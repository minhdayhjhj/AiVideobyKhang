import { GoogleGenAI } from "@google/genai";
import { AspectRatio, VideoResolution, VideoDuration, VideoGenerationStatus } from '../types';

// Fix: Use `process.env.API_KEY` as configured in `vite.config.ts`.
// This resolves the TypeScript error "Property 'env' does not exist on type 'ImportMeta'".
const apiKey = process.env.API_KEY;

if (!apiKey) {
    throw new Error("VITE_API_KEY environment variable not set. Please create a .env file and add it.");
}

const ai = new GoogleGenAI({ apiKey: apiKey });

const getFriendlyErrorMessage = (error: unknown): string => {
    let message = "Đã xảy ra lỗi không xác định trong quá trình tạo.";
    if (error instanceof Error) {
        message = error.message;
    }

    if (message.toLowerCase().includes('safety')) {
        return "Tạo thất bại: Mô tả hoặc phản hồi đã bị chặn bởi chính sách an toàn. Vui lòng điều chỉnh mô tả của bạn và thử lại.";
    }
    if (message.toLowerCase().includes('quota')) {
        return "Tạo thất bại: Bạn đã vượt quá hạn ngạch API của mình. Vui lòng kiểm tra giới hạn tài khoản của bạn.";
    }
     if (message.toLowerCase().includes('api key not valid')) {
        return "Tạo thất bại: Khóa API của bạn không hợp lệ. Vui lòng đảm bảo nó được cấu hình chính xác trong file .env.";
    }
    if (message.includes("No image was generated")) {
        return "Tạo thất bại: Không có hình ảnh nào được tạo. Mô tả có thể đã bị chặn. Vui lòng thử một mô tả khác.";
    }

    return `Tạo thất bại: ${message}. Vui lòng kiểm tra console để biết thêm chi tiết.`;
}

export const generateImage = async (prompt: string, aspectRatio: AspectRatio): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: aspectRatio,
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
            throw new Error("No image was generated. The response may have been blocked.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error(getFriendlyErrorMessage(error));
    }
};

export const generateVideo = async (prompt: string, resolution: VideoResolution, duration: VideoDuration, onStatusUpdate: (status: VideoGenerationStatus, message: string) => void): Promise<string> => {
    try {
        onStatusUpdate('initializing', "Đang gửi yêu cầu đến mô hình tạo video...");
        // Note: The 'resolution' and 'duration' parameters are included for future API compatibility.
        // The current API generates video at a default resolution and length.
        let operation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: prompt,
            config: {
                numberOfVideos: 1
            }
        });

        onStatusUpdate('processing', "Quá trình tạo video đã bắt đầu. Việc này có thể mất vài phút...");
        
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 10000));
            onStatusUpdate('processing', "Đang kiểm tra trạng thái video...");
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }
        
        onStatusUpdate('downloading', "Xử lý video hoàn tất! Đang tìm nạp tệp của bạn...");
        
        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) {
            throw new Error("Video URI not found in the operation response.");
        }

        const response = await fetch(`${downloadLink}&key=${apiKey}`);
        if (!response.ok) {
            throw new Error(`Failed to download video: ${response.statusText}`);
        }
        
        const videoBlob = await response.blob();
        onStatusUpdate('downloading', "Tải video thành công. Đang tạo URL cục bộ...");
        return URL.createObjectURL(videoBlob);

    } catch (error) {
        console.error("Error generating video:", error);
        throw new Error(getFriendlyErrorMessage(error));
    }
};