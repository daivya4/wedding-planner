
export interface WeddingEvent {
  time: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface Photo {
  id: string;
  name: string;
  thumbnailLink: string;
  webContentLink: string;
  alt: string;
}

export interface User {
  username: string;
}