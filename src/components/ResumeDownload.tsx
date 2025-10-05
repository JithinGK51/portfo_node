'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Resume } from '@/types';
import { cn, formatFileSize, formatDate } from '@/lib/utils';

interface ResumeDownloadProps {
  className?: string;
  variant?: 'button' | 'card' | 'inline';
  showDetails?: boolean;
}

const ResumeDownload: React.FC<ResumeDownloadProps> = ({
  className,
  variant = 'button',
  showDetails = false
}) => {
  const [resume, setResume] = useState<Resume | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchResume();
  }, []);

  const fetchResume = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getResume();
      setResume(response.resume);
    } catch (error: any) {
      console.error('Failed to fetch resume:', error);
      if (error.message.includes('Authentication required')) {
        setError('Demo mode: Resume not available');
      } else {
        setError('Failed to load resume information');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!resume) return;

    try {
      setIsDownloading(true);
      setDownloadStatus('idle');
      setError(null);

      const blob = await apiClient.downloadResume();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = resume.originalName || 'resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setDownloadStatus('success');
      
      // Reset status after 3 seconds
      setTimeout(() => setDownloadStatus('idle'), 3000);
    } catch (error) {
      console.error('Download failed:', error);
      setError('Failed to download resume');
      setDownloadStatus('error');
      
      // Reset status after 5 seconds
      setTimeout(() => setDownloadStatus('idle'), 5000);
    } finally {
      setIsDownloading(false);
    }
  };

  const renderButton = () => {
    const baseClasses = "inline-flex items-center justify-center space-x-2 font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";
    
    const variantClasses = {
      button: "px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 focus:ring-blue-500 shadow-lg hover:shadow-xl",
      card: "w-full p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-blue-300 dark:hover:border-blue-600 focus:ring-blue-500 shadow-sm hover:shadow-md",
      inline: "px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-blue-500"
    };

    const iconSize = variant === 'card' ? 20 : 16;
    const textSize = variant === 'card' ? 'text-lg' : 'text-sm';

    return (
      <motion.button
        onClick={handleDownload}
        disabled={isLoading || isDownloading || !resume}
        className={cn(
          baseClasses,
          variantClasses[variant],
          (isLoading || isDownloading || !resume) && "opacity-50 cursor-not-allowed"
        )}
        whileHover={{ scale: variant === 'card' ? 1.02 : 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {isDownloading ? (
          <Loader2 size={iconSize} className="animate-spin" />
        ) : downloadStatus === 'success' ? (
          <CheckCircle size={iconSize} className="text-green-500" />
        ) : downloadStatus === 'error' ? (
          <AlertCircle size={iconSize} className="text-red-500" />
        ) : (
          <Download size={iconSize} />
        )}
        
        <span className={textSize}>
          {isDownloading 
            ? 'Downloading...' 
            : downloadStatus === 'success' 
            ? 'Downloaded!' 
            : downloadStatus === 'error'
            ? 'Failed'
            : 'Download Resume'
          }
        </span>
      </motion.button>
    );
  };

  const renderCard = () => (
    <motion.div
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
            <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Download Resume
          </h3>
          
          {isLoading ? (
            <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
              <Loader2 size={16} className="animate-spin" />
              <span className="text-sm">Loading resume...</span>
            </div>
          ) : error ? (
            <div className="flex items-center space-x-2 text-red-500">
              <AlertCircle size={16} />
              <span className="text-sm">{error}</span>
            </div>
          ) : resume ? (
            <div className="space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {resume.originalName}
              </p>
              <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                <span>{formatFileSize(resume.size)}</span>
                <span>•</span>
                <span>Updated {formatDate(resume.updatedAt)}</span>
                {resume.downloadCount > 0 && (
                  <>
                    <span>•</span>
                    <span>{resume.downloadCount} downloads</span>
                  </>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No resume available
            </p>
          )}
        </div>
      </div>
      
      <div className="mt-4">
        {renderButton()}
      </div>
    </motion.div>
  );

  if (variant === 'card') {
    return renderCard();
  }

  return (
    <div className={cn("resume-download", className)}>
      {renderButton()}
      
      {showDetails && resume && (
        <motion.div
          className="mt-3 text-xs text-gray-500 dark:text-gray-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <span>{formatFileSize(resume.size)}</span>
            <span>Updated {formatDate(resume.updatedAt)}</span>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ResumeDownload;
