'use client'

import { useState } from 'react'
import { Upload, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import QuizGenerator from './components/QuizGenerator'
import QuizDisplay from './components/QuizDisplay'
import { Quiz } from './types'

export default function Home() {
  const [documentContent, setDocumentContent] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [error, setError] = useState('')

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      setDocumentContent(content)
      setError('')
    }
    reader.readAsText(file)
  }

  const handleTextInput = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDocumentContent(event.target.value)
    setError('')
  }

  const handleGenerateQuiz = async () => {
    if (!documentContent.trim()) {
      setError('请先输入或上传文档内容')
      return
    }

    setIsGenerating(true)
    setError('')

    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: documentContent }),
      })

      if (!response.ok) {
        throw new Error('生成试题失败')
      }

      const data = await response.json()
      setQuizzes(data.quizzes)
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成试题时发生错误')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* 文档输入区域 */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">文档内容输入</h2>
        
        {/* 文件上传 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            上传文档文件
          </label>
          <div className="flex items-center space-x-4">
            <label className="btn-secondary cursor-pointer inline-flex items-center">
              <Upload className="w-4 h-4 mr-2" />
              选择文件
              <input
                type="file"
                accept=".txt,.md,.doc,.docx"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <span className="text-sm text-gray-500">
              支持 .txt, .md, .doc, .docx 格式
            </span>
          </div>
        </div>

        {/* 文本输入 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            或直接输入文本内容
          </label>
          <textarea
            value={documentContent}
            onChange={handleTextInput}
            placeholder="请在此输入文档内容，或者上传文档文件..."
            className="input-field h-32 resize-none"
          />
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        {/* 生成按钮 */}
        <button
          onClick={handleGenerateQuiz}
          disabled={isGenerating || !documentContent.trim()}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              正在生成试题...
            </>
          ) : (
            <>
              <FileText className="w-4 h-4 mr-2" />
              生成试题
            </>
          )}
        </button>
      </div>

      {/* 试题展示区域 */}
      {quizzes.length > 0 && (
        <div className="card">
          <div className="flex items-center mb-4">
            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
            <h2 className="text-xl font-semibold">生成的试题</h2>
          </div>
          <QuizDisplay quizzes={quizzes} />
        </div>
      )}
    </div>
  )
}
