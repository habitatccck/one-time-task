export interface Quiz {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
  category?: string
  difficulty?: 'easy' | 'medium' | 'hard'
  knowledgePoints?: string[]
  relatedTopics?: string[]
}

export interface QuizGenerationRequest {
  content: string
  numQuestions?: number
  difficulty?: 'easy' | 'medium' | 'hard'
  includeExplanations?: boolean
  categories?: string[]
}

export interface QuizGenerationResponse {
  quizzes: Quiz[]
  totalGenerated: number
  processingTime: number
}
