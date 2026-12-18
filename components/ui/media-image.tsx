'use client'

import React from 'react';
import { getMedia, MediaAsset } from '@/lib/media-manager';

interface MediaImageProps {
  mediaId: string;
  className?: string;
  width?: number;
  height?: number;
  fallback?: string;
  style?: React.CSSProperties;
  onLoad?: () => void;
  onError?: () => void;
}

export function MediaImage({ 
  mediaId, 
  className = '', 
  width, 
  height, 
  fallback = '/placeholder.jpg',
  style,
  onLoad,
  onError
}: MediaImageProps) {
  const media = getMedia(mediaId);
  
  if (!media) {
    console.warn(`Media asset not found: ${mediaId}`);
    return (
      <img
        src={fallback}
        alt="Fallback"
        className={className}
        width={width}
        height={height}
        style={style}
        onError={onError}
        onLoad={onLoad}
      />
    );
  }

  return (
    <img
      src={media.url}
      alt={media.alt || media.title || ''}
      className={className}
      width={width || media.width}
      height={height || media.height}
      style={style}
      onError={onError}
      onLoad={onLoad}
    />
  );
}

// SPECIALIZED COMPONENTS FOR COMMON USE CASES

export function Logo({ mediaId, className = '', style }: { mediaId: string; className?: string; style?: React.CSSProperties }) {
  return (
    <MediaImage
      mediaId={mediaId}
      className={`object-contain ${className}`}
      style={{ maxWidth: '200px', maxHeight: '60px', ...style }}
    />
  );
}

export function HeroImage({ mediaId, className = '' }: { mediaId: string; className?: string }) {
  return (
    <MediaImage
      mediaId={mediaId}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}

export function Thumbnail({ mediaId, className = '', size = 'medium' }: { 
  mediaId: string; 
  className?: string; 
  size?: 'small' | 'medium' | 'large' 
}) {
  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-32 h-32',
    large: 'w-48 h-48'
  };

  return (
    <MediaImage
      mediaId={mediaId}
      className={`object-cover rounded-lg ${sizeClasses[size]} ${className}`}
    />
  );
}

export function Avatar({ mediaId, className = '', size = 'medium' }: { 
  mediaId: string; 
  className?: string; 
  size?: 'small' | 'medium' | 'large' 
}) {
  const sizeClasses = {
    small: 'w-8 h-8',
    medium: 'w-12 h-12',
    large: 'w-16 h-16'
  };

  return (
    <MediaImage
      mediaId={mediaId}
      className={`object-cover rounded-full ${sizeClasses[size]} ${className}`}
    />
  );
}

export function ContentImage({ mediaId, className = '', style }: { 
  mediaId: string; 
  className?: string; 
  style?: React.CSSProperties 
}) {
  return (
    <MediaImage
      mediaId={mediaId}
      className={`w-full h-auto object-cover rounded-lg ${className}`}
      style={style}
    />
  );
}
