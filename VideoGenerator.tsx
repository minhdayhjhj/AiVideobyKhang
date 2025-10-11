
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { generateVideo } from '../services/geminiService';
import { VIDEO_GENERATION_MESSAGES } from '../constants';
import { VideoResolution, VideoDuration, VideoGenerationStatus } from '../types';
import LoadingSpinner from './LoadingSpinner';
import { SparklesIcon, VideoIcon } from './Icons';

const resolutions: { value: VideoResolution; label: string }[] = [
    { value: "720p", label: "HD" },
    { value: "1080p", label: "Full HD" },
    { value: "4K", label: "Ultra HD" },
];

const durations: { value: VideoDuration; label: string }[] = [
    { value: 5, label: "5s" },
    { value: 15, label: "15s" },
    { value: 30, label: "30s" },
    { value: 60, label: "60s" },
];

const ProgressStep = ({ label, isActive, isCompleted }: { label: string, isActive: boolean, isCompleted: boolean }) => (
    <div className="flex flex-col md:flex-row items-center transition-all duration-500">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
            isActive 
                ? 'bg-cyan-500 border-cyan-300 text-white animate-pulse' 
                : isCompleted 
                ? 'bg-green-500 border-green-400 text-white' 
                : 'bg-gray-700 border-gray-600 text-gray-400'
        }`}>
            {isCompleted ? '✓' : '●'}
        </div>
        <span className={`mt-2 md:mt-0 md:ml-2 text-xs font-semibold ${isActive || isCompleted ? 'text-white' : 'text-gray-500'}`}>{label}</span>
    </div>
);

const GenerationProgress = ({ currentStage }: { currentStage: VideoGenerationStatus | null }) => {
    const steps: { stage: VideoGenerationStatus; label: string }[] = [
        { stage: 'initializing', label: 'Khởi tạo' },
        { stage: 'processing', label: 'Xử lý' },
        { stage: 'downloading', label: 'Tải về' },
    ];
    
    const currentStageIndex = currentStage ? steps.findIndex(step => step.stage === currentStage) : -1;

    return (
        <div className="flex justify-center items-center w-full max-w-md mx-auto my-6">
            {steps.map((step, index) => (
                <React.Fragment key={step.stage}>
                    <ProgressStep
                        label={step.label}
                        isActive={currentStageIndex === index}
                        isCompleted={currentStageIndex > index}
                    />
                    {index < steps.length - 1 && <div className={`flex-1 h-1 rounded-full mx-2 ${currentStageIndex > index ? 'bg-green-500' : 'bg-gray-600'}`}></div>}
                </React.Fragment>
            ))}
        </div>
    );
};

const VideoGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [resolution, setResolution] = useState<VideoResolution>('1080p');
    const [duration, setDuration] = useState<VideoDuration>(15);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<string>('');
    const [generationStage, setGenerationStage] = useState<VideoGenerationStatus | null>(null);
    const messageIntervalRef = useRef<number | null>(null);

    useEffect(() => {
        if (isLoading && generationStage === 'processing') {
            let messageIndex = 0;
            setStatusMessage(VIDEO_GENERATION_MESSAGES[messageIndex]);
            messageIntervalRef.current = window.setInterval(() => {
                messageIndex = (messageIndex + 1) % VIDEO_GENERATION_MESSAGES.length;
                setStatusMessage(VIDEO_GENERATION_MESSAGES[messageIndex]);
            }, 5000);
        } else if (messageIntervalRef.current) {
            clearInterval(messageIntervalRef.current);
            messageIntervalRef.current = null;
        }
        
        return () => {
            if (messageIntervalRef.current) {
                clearInterval(messageIntervalRef.current);
            }
        };
    }, [isLoading, generationStage]);

    const handleGenerate = useCallback(async () => {
        if (!prompt) {
            setError('Vui lòng nhập mô tả để tạo video.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedVideoUrl(null);
        setGenerationStage('initializing');

        try {
            const onStatusUpdate = (status: VideoGenerationStatus, message: string) => {
                setGenerationStage(status);
                 switch (status) {
                    case 'initializing':
                        setStatusMessage("Đang khởi tạo yêu cầu...");
                        break;
                    case 'processing':
                        if (message.includes("Checking video status...")) {
                             // Let the useEffect handle the cycling messages
                        } else {
                            setStatusMessage("Đang xử lý, việc này có thể mất vài phút...");
                        }
                        break;
                    case 'downloading':
                        setStatusMessage("Đang tải xuống video của bạn...");
                        break;
                    default:
                        setStatusMessage(message);
                        break;
                }
            };
            const videoUrl = await generateVideo(prompt, resolution, duration, onStatusUpdate);
            setGeneratedVideoUrl(videoUrl);
            setStatusMessage('Video của bạn đã sẵn sàng!');
            setGenerationStage('done');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            setStatusMessage('Tạo video thất bại.');
            setGenerationStage('error');
        } finally {
            setIsLoading(false);
        }
    }, [prompt, resolution, duration]);

    return (
        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            <div className="flex flex-col space-y-6">
                <div>
                    <label htmlFor="prompt-video" className="block text-lg font-medium text-cyan-400 mb-2">
                        Mô Tả Cảnh Video Của Bạn
                    </label>
                    <textarea
                        id="prompt-video"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="VD: Một cảnh quay điện ảnh của một con đại bàng hùng vĩ bay lượn trên dãy núi mờ sương lúc bình minh"
                        className="w-full h-32 p-3 bg-gray-800 border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors text-gray-200 placeholder-gray-500"
                        rows={4}
                    />
                </div>
                
                <div>
                    <label className="block text-lg font-medium text-cyan-400 mb-3">Độ Phân Giải</label>
                    <div className="flex flex-wrap gap-2">
                        {resolutions.map((res) => (
                            <button
                                key={res.value}
                                onClick={() => setResolution(res.value)}
                                className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                                    resolution === res.value
                                        ? 'bg-purple-600 text-white ring-2 ring-purple-400'
                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                }`}
                            >
                                {res.label} ({res.value})
                            </button>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                        Lưu ý: Tùy chọn độ phân giải dành cho tương lai. Video hiện được tạo ở chất lượng cao mặc định.
                    </p>
                </div>

                <div>
                    <label className="block text-lg font-medium text-cyan-400 mb-3">Thời Lượng</label>
                    <div className="flex flex-wrap gap-2">
                        {durations.map((d) => (
                            <button
                                key={d.value}
                                onClick={() => setDuration(d.value)}
                                className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                                    duration === d.value
                                        ? 'bg-purple-600 text-white ring-2 ring-purple-400'
                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                }`}
                            >
                                {d.label}
                            </button>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                        Lưu ý: Thời lượng dành cho khả năng tương thích API trong tương lai. Video hiện được tạo với độ dài mặc định.
                    </p>
                </div>

                <div className="bg-yellow-900/30 border border-yellow-700 text-yellow-300 px-4 py-3 rounded-lg text-sm">
                    <strong>Lưu ý:</strong> Tạo video là một quá trình phức tạp và có thể mất vài phút để hoàn thành. Vui lòng kiên nhẫn.
                </div>

                <button
                    onClick={handleGenerate}
                    disabled={isLoading}
                    className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-transform"
                >
                    {isLoading ? (
                        <>
                            <LoadingSpinner className="w-5 h-5 mr-3" />
                            Đang tạo Video...
                        </>
                    ) : (
                        <>
                            <SparklesIcon className="w-5 h-5 mr-2" />
                            Tạo Video ({duration}s)
                        </>
                    )}
                </button>
            </div>
            
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 flex items-center justify-center min-h-[300px] md:min-h-full relative overflow-hidden">
                {isLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/50">
                        <VideoIcon className="w-32 h-32 text-gray-700/50 absolute" />
                        <div className="text-center w-full px-4 z-10">
                            <LoadingSpinner className="w-12 h-12 mx-auto" />
                            <GenerationProgress currentStage={generationStage} />
                            <p className="mt-4 text-gray-300 font-medium h-6">{statusMessage}</p>
                        </div>
                    </div>
                )}
                {error && <div className="text-red-400 text-center p-4">{error}</div>}
                {!isLoading && !error && generatedVideoUrl && (
                    <video src={generatedVideoUrl} controls className="rounded-md max-w-full max-h-full z-10" />
                )}
                {!isLoading && !error && !generatedVideoUrl && (
                     <div className="text-center text-gray-500">
                        <VideoIcon className="w-16 h-16 mx-auto mb-4" />
                        <p>Video của bạn sẽ xuất hiện ở đây.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VideoGenerator;
