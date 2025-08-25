'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Check, X } from 'lucide-react'
import { Quiz } from '../types'

interface QuizDisplayProps {
  quizzes: Quiz[]
}

export default function QuizDisplay({ quizzes }: QuizDisplayProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: number }>({})
  const [showAnswers, setShowAnswers] = useState<{ [key: string]: boolean }>({})
  const [showExplanations, setShowExplanations] = useState<{ [key: string]: boolean }>({})

  const handleAnswerSelect = (quizId: string, optionIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [quizId]: optionIndex
    }))
  }

  const toggleAnswers = (quizId: string) => {
    setShowAnswers(prev => ({
      ...prev,
      [quizId]: !prev[quizId]
    }))
  }

  const toggleExplanations = (quizId: string) => {
    setShowExplanations(prev => ({
      ...prev,
      [quizId]: !prev[quizId]
    }))
  }

  const isCorrect = (quiz: Quiz) => {
    const selected = selectedAnswers[quiz.id]
    return selected === quiz.correctAnswer
  }

  const getScore = () => {
    let correct = 0
    let total = 0
    
    quizzes.forEach(quiz => {
      if (selectedAnswers[quiz.id] !== undefined) {
        total++
        if (isCorrect(quiz)) {
          correct++
        }
      }
    })
    
    return { correct, total, percentage: total > 0 ? Math.round((correct / total) * 100) : 0 }
  }

  const score = getScore()

  return (
    <div className="space-y-6">
      {/* 统计信息 */}
      {Object.keys(selectedAnswers).length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-blue-800">
                得分: {score.correct}/{score.total} ({score.percentage}%)
              </span>
            </div>
            <div className="text-sm text-blue-600">
              已答题: {Object.keys(selectedAnswers).length}/{quizzes.length}
            </div>
          </div>
        </div>
      )}

      {/* 试题列表 */}
      <div className="space-y-6">
        {quizzes.map((quiz, index) => (
          <div key={quiz.id} className="border border-gray-200 rounded-lg p-6 bg-white">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                第 {index + 1} 题
              </h3>
              {quiz.difficulty && (
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  quiz.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                  quiz.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {quiz.difficulty === 'easy' ? '简单' : 
                   quiz.difficulty === 'medium' ? '中等' : '困难'}
                </span>
              )}
            </div>

            <p className="text-gray-800 mb-4">{quiz.question}</p>

            {/* 选项 */}
            <div className="space-y-2 mb-4">
              {quiz.options.map((option, optionIndex) => {
                const isSelected = selectedAnswers[quiz.id] === optionIndex
                const isCorrectAnswer = optionIndex === quiz.correctAnswer
                const showResult = showAnswers[quiz.id]
                
                return (
                  <label
                    key={optionIndex}
                    className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                      isSelected
                        ? isCorrectAnswer
                          ? 'bg-green-50 border-green-300'
                          : 'bg-red-50 border-red-300'
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <input
                      type="radio"
                      name={quiz.id}
                      value={optionIndex}
                      checked={isSelected}
                      onChange={() => handleAnswerSelect(quiz.id, optionIndex)}
                      className="sr-only"
                    />
                    <div className="flex items-center w-full">
                      <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                        isSelected
                          ? isCorrectAnswer
                            ? 'border-green-500 bg-green-500'
                            : 'border-red-500 bg-red-500'
                          : 'border-gray-300'
                      }`}>
                        {isSelected && (
                          isCorrectAnswer ? (
                            <Check className="w-3 h-3 text-white" />
                          ) : (
                            <X className="w-3 h-3 text-white" />
                          )
                        )}
                      </div>
                      <span className="text-gray-800">{option}</span>
                      {showResult && isCorrectAnswer && !isSelected && (
                        <Check className="w-4 h-4 text-green-500 ml-2" />
                      )}
                    </div>
                  </label>
                )
              })}
            </div>

            {/* 操作按钮 */}
            <div className="flex space-x-3">
              <button
                onClick={() => toggleAnswers(quiz.id)}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
              >
                {showAnswers[quiz.id] ? (
                  <>
                    <ChevronUp className="w-4 h-4 mr-1" />
                    隐藏答案
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 mr-1" />
                    查看答案
                  </>
                )}
              </button>
              
              {quiz.explanation && (
                <button
                  onClick={() => toggleExplanations(quiz.id)}
                  className="text-sm text-purple-600 hover:text-purple-800 flex items-center"
                >
                  {showExplanations[quiz.id] ? (
                    <>
                      <ChevronUp className="w-4 h-4 mr-1" />
                      隐藏解析
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4 mr-1" />
                      查看解析
                    </>
                  )}
                </button>
              )}
            </div>

            {/* 解析 */}
            {showExplanations[quiz.id] && quiz.explanation && (
              <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <h4 className="text-sm font-medium text-purple-800 mb-2">解析：</h4>
                <p className="text-sm text-purple-700">{quiz.explanation}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
