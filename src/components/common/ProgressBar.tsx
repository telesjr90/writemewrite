import React from 'react';
import { motion } from 'framer-motion';

interface ProgressBarProps {
    progress: number;
    status: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, status }) => {
    return (
        <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
                className="absolute top-0 left-0 h-full bg-blue-500"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, progress)}%` }}
                transition={{ duration: 0.3 }}
            />
            {status === 'processing' && progress < 100 && (
                <motion.div
                    className="absolute top-0 left-0 h-full w-full"
                    initial={{ opacity: 0.2 }}
                    animate={{ opacity: 0.4 }}
                    transition={{
                        repeat: Infinity,
                        repeatType: 'reverse',
                        duration: 1
                    }}
                    style={{
                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                    }}
                />
            )}
        </div>
    );
}; 