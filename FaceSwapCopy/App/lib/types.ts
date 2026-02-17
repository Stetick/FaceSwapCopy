// Navigation types
export type RootStackParamList = {
  // Onboarding Flow
  OnboardingScreen1: undefined;
  OnboardingScreen2: undefined;
  OnboardingScreen3: undefined;
  OnboardingScreen4: undefined;
  
  // Main App (PagerView containing Home + ChooseVideo)
  MainApp: undefined;
  
  // Future screens (will be added to Stack)
  TrimVideo: { videoUri: string };
  ChooseFace: { videoUri: string; startTime?: number; endTime?: number };
  Processing: { jobId: string };
  Result: { videoUri: string };
  MyCreations: undefined;
};

// Database types
export interface Job {
  job_id: string;
  user_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  input_video_url: string;
  input_photo_url: string;
  output_video_url: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  credits: number;
  created_at: string;
}

export interface ContentReport {
  id: string;
  job_id: string;
  reported_by: string;
  reason: string;
  reported_at: string;
  reviewed: boolean;
}

