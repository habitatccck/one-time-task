'use client'

import { useState } from 'react'
import { Settings, Plus, Minus } from 'lucide-react'

interface QuizGeneratorProps {
  onGenerate: (config: QuizConfig) => void
  isGenerating: boolean
}

export interface QuizConfig {
  numQuestions: number
  difficulty: 'easy' | 'medium' | 'hard'
  includeExplanations: boolean
  categories: string[]
}

export default function QuizGenerator({ onGenerate, isGenerating }: QuizGeneratorProps) {
  const [config, setConfig] = useState<QuizConfig>({
    numQuestions: 5,
    difficulty: 'medium',
    includeExplanations: true,
    categories: []
  })

  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleGenerate = () => {
    onGenerate(config)
  }

  const updateNumQuestions = (increment: boolean) => {
    setConfig(prev => ({
      ...prev,
      numQuestions: Math.max(1, Math.min(20, prev.numQuestions + (increment ? 1 : -1)))
    }))
  }

  const handleNumQuestionsChange = (value: string) => {
    const num = parseInt(value) || 5
    setConfig(prev => ({
      ...prev,
      numQuestions: Math.max(1, Math.min(20, num))
    }))
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">生成配置</h3>
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-sm text-gray-600 hover:text-gray-800 flex items-center"
        >
          <Settings className="w-4 h-4 mr-1" />
          {showAdvanced ? '隐藏' : '高级'}设置
        </button>
      </div>

      {/* 基础配置 */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            题目数量
          </label>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => updateNumQuestions(false)}
              disabled={config.numQuestions <= 1}
              className="p-2 rounded border hover:bg-gray-50 disabled:opacity-50"
            >
              <Minus className="w-4 h-4" />
            </button>
            <input
              type="number"
              min="1"
              max="20"
              value={config.numQuestions}
              onChange={(e) => handleNumQuestionsChange(e.target.value)}
              className="w-16 text-center border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => updateNumQuestions(true)}
              disabled={config.numQuestions >= 20}
              className="p-2 rounded border hover:bg-gray-50 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">可设置 1-20 题</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            难度等级
          </label>
          <select
            value={config.difficulty}
            onChange={(e) => setConfig(prev => ({ ...prev, difficulty: e.target.value as any }))}
            className="input-field"
          >
            <option value="easy">简单</option>
            <option value="medium">中等</option>
            <option value="hard">困难</option>
          </select>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="includeExplanations"
            checked={config.includeExplanations}
            onChange={(e) => setConfig(prev => ({ ...prev, includeExplanations: e.target.checked }))}
            className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
          />
          <label htmlFor="includeExplanations" className="ml-2 text-sm text-gray-700">
            包含详细解析
          </label>
        </div>
      </div>

      {/* 高级配置 */}
      {showAdvanced && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-3">高级选项</h4>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              题目分类（可选）
            </label>
            <input
              type="text"
              placeholder="输入分类，用逗号分隔"
              className="input-field"
              onChange={(e) => {
                const categories = e.target.value.split(',').map(c => c.trim()).filter(c => c)
                setConfig(prev => ({ ...prev, categories }))
              }}
            />
            <p className="text-xs text-gray-500 mt-1">
              例如：概念理解, 应用分析, 综合判断
            </p>
          </div>
        </div>
      )}

      <div className="mt-6">
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="btn-primary w-full disabled:opacity-50"
        >
          {isGenerating ? '正在生成...' : '生成试题'}
        </button>
      </div>
    </div>
  )
}
