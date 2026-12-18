'use client'

import React from 'react';
import { getMedia, MediaAsset } from '@/lib/media-manager';

interface MediaVideoProps {
  mediaId: string;
  className?: string;
  width?: number;
  height?: number;
  autoplay?: boolean;
  muted?: boolean;
  controls?: boolean;
  loop?: boolean;
  style?: React.CSSProperties;
}

export function MediaVideo({ 
  mediaId, 
  className = '', 
  width, 
  height, 
  autoplay = false,
  muted = false,
  controls = true,
  loop = false,
  style
}: MediaVideoProps) {
  const media = getMedia(mediaId);
  
  if (!media) {
    console.warn(`Video asset not found: ${mediaId}`);
    return (
      <div className={`bg-gray-200 flex items-center justify-center ${className}`} style={{ width, height, ...style }}>
        <span className="text-gray-500">Video not found</span>
      </div>
    );
  }

  // Handle YouTube embeds
  if (media.url.includes('youtube.com') || media.url.includes('youtu.be')) {
    const videoId = media.url.includes('youtu.be') 
      ? media.url.split('/').pop()
      : media.url.split('v=')[1]?.split('&')[0];
    
    const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=${autoplay ? 1 : 0}&mute=${muted ? 1 : 0}&loop=${loop ? 1 : 0}`;
    
    return (
      <iframe
        src={embedUrl}
        title={media.title || 'Video'}
        className={className}
        style={{ width, height, border: 'none', ...style }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  // Handle direct video files
  return (
    <video
      src={media.url}
      className={className}
      style={{ width, height, ...style }}
      autoPlay={autoplay}
      muted={muted}
      controls={controls}
      loop={loop}
      title={media.title || 'Video'}
    />
  );
}

// SPECIALIZED VIDEO COMPONENTS

export function HeroVideo({ mediaId, className = '' }: { mediaId: string; className?: string }) {
  return (
    <MediaVideo
      mediaId={mediaId}
      className={`w-full h-full object-cover ${className}`}
      autoplay={true}
      muted={true}
      loop={true}
      controls={false}
    />
  );
}

export function ContentVideo({ mediaId, className = '', style }: { 
  mediaId: string; 
  className?: string; 
  style?: React.CSSProperties 
}) {
  return (
    <MediaVideo
      mediaId={mediaId}
      className={`w-full max-w-2xl rounded-lg ${className}`}
      style={style}
      controls={true}
    />
  );
}

export function ThumbnailVideo({ mediaId, className = '', size = 'medium' }: { 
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
    <MediaVideo
      mediaId={mediaId}
      className={`object-cover rounded-lg ${sizeClasses[size]} ${className}`}
      controls={false}
      muted={true}
    />
  );
}
