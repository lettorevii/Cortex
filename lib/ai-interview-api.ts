// AI Interview API Integration

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000"

interface CV {
  id: number
  original_filename: string
  full_name?: string
  email?: string
  phone_number?: string
  location?: string
  skills?: string
  overall_summary?: string
  created_at: string
}

interface InterviewMessage {
  role: "ai" | "user"
  content: string
  timestamp: string
  audio_url?: string
}

interface Interview {
  id: number
  user_id: number
  cv_analysis_id: number
  status: string
  conversation_history: InterviewMessage[]
  started_at: string
  ended_at?: string
  interview_summary?: string
  evaluation_notes?: string
  created_at: string
  updated_at: string
}

interface AIMessageResponse {
  message: string
  audio_url?: string
  timestamp: string
}

const getAuthHeaders = () => {
  const token = localStorage.getItem("token")
  return {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
  }
}

export const aiInterviewApi = {
  async getCVsForInterview(): Promise<CV[]> {
    const response = await fetch(`${API_BASE_URL}/api/ai-interview/cvs`, {
      headers: getAuthHeaders()
    })

    if (!response.ok) {
      throw new Error("Failed to fetch CVs")
    }

    return response.json()
  },

  async startInterview(cvId: number): Promise<Interview> {
    const response = await fetch(`${API_BASE_URL}/api/ai-interview/start`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ cv_analysis_id: cvId })
    })

    if (!response.ok) {
      throw new Error("Failed to start interview")
    }

    return response.json()
  },

  async getInterview(interviewId: number): Promise<Interview> {
    const response = await fetch(`${API_BASE_URL}/api/ai-interview/${interviewId}`, {
      headers: getAuthHeaders()
    })

    if (!response.ok) {
      throw new Error("Failed to fetch interview")
    }

    return response.json()
  },

  async sendMessage(interviewId: number, message: string): Promise<AIMessageResponse> {
    const response = await fetch(`${API_BASE_URL}/api/ai-interview/${interviewId}/message`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ message })
    })

    if (!response.ok) {
      throw new Error("Failed to send message")
    }

    return response.json()
  },

  async sendAudio(interviewId: number, audioBlob: Blob): Promise<AIMessageResponse> {
    // First convert audio to text (you'll need to implement speech-to-text)
    // For now, this is a placeholder
    throw new Error("Speech-to-text not implemented yet")
  },

  getAudioUrl(audioPath: string): string {
    if (!audioPath) return ""
    return `${API_BASE_URL}${audioPath}`
  },

  async endInterview(interviewId: number): Promise<Interview> {
    const response = await fetch(`${API_BASE_URL}/api/ai-interview/${interviewId}/end`, {
      method: "POST",
      headers: getAuthHeaders()
    })

    if (!response.ok) {
      throw new Error("Failed to end interview")
    }

    return response.json()
  },

  async listInterviews(): Promise<Interview[]> {
    const response = await fetch(`${API_BASE_URL}/api/ai-interview/list`, {
      headers: getAuthHeaders()
    })

    if (!response.ok) {
      throw new Error("Failed to fetch interviews")
    }

    return response.json()
  }
}

export type { CV, Interview, InterviewMessage, AIMessageResponse }
