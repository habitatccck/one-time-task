import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage } from "@langchain/core/messages";
import { Quiz, QuizGenerationRequest } from "../../types";

// 检查环境变量
if (!process.env.OPENAI_API_KEY) {
  console.error("错误: 未找到 OPENAI_API_KEY 环境变量");
  console.error("请在 Vercel 项目设置中添加环境变量 OPENAI_API_KEY");
}

// 初始化OpenAI模型
const model = new ChatOpenAI({
  modelName: "gpt-3.5-turbo",
  temperature: 0.7,
  openAIApiKey: process.env.OPENAI_API_KEY,
  configuration: {
    baseURL: "https://api.openai-proxy.org/v1",
  },
});

// 生成试题的提示模板
const generateQuizPrompt = (content: string, numQuestions: number = 5) => `
基于以下文档内容，生成${numQuestions}道高质量的4选1选择题。

文档内容：
${content}

请按照以下JSON格式返回试题：

{
  "quizzes": [
    {
      "id": "unique_id_1",
      "question": "问题内容",
      "options": ["选项A", "选项B", "选项C", "选项D"],
      "correctAnswer": 0,
      "explanation": "正确答案的详细解析",
      "difficulty": "easy|medium|hard",
      "category": "题目分类"
    }
  ]
}

要求：
1. 问题要基于文档内容，确保准确性
2. 选项要合理，干扰项要有迷惑性
3. correctAnswer使用0-3的索引（0=A, 1=B, 2=C, 3=D）
4. 解析要详细说明为什么选择该答案
5. 难度要合理分布
6. 确保JSON格式正确，可以直接解析
`;

export async function POST(request: NextRequest) {
  const requestId = `req_${Date.now()}_${Math.random()
    .toString(36)
    .substr(2, 9)}`;

  // 检查 API key 是否配置
  if (!process.env.OPENAI_API_KEY) {
    console.error(`[${requestId}] 错误: 未配置 OPENAI_API_KEY 环境变量`);
    return NextResponse.json(
      {
        error: "服务器配置错误：未找到 OpenAI API 密钥",
        details: "请在 Vercel 项目设置中添加 OPENAI_API_KEY 环境变量",
      },
      { status: 500 }
    );
  }

  try {
    const startTime = Date.now();
    const body: QuizGenerationRequest = await request.json();
    const { content, numQuestions = 5 } = body;

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: "文档内容不能为空" }, { status: 400 });
    }

    // 调用OpenAI生成试题
    const prompt = generateQuizPrompt(content, numQuestions);
    const response = await model.invoke([new HumanMessage(prompt)]);

    // 解析返回的JSON
    let quizzes: Quiz[] = [];
    try {
      const content = response.content as string;
      const jsonMatch = content.match(/\{[\s\S]*\}/);

      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        quizzes = parsed.quizzes || [];
      } else {
        throw new Error("无法解析返回的JSON格式");
      }
    } catch (parseError) {
      console.error(`[${requestId}] 解析试题JSON失败:`, parseError);
      return NextResponse.json(
        { error: "生成试题格式错误，请重试" },
        { status: 500 }
      );
    }

    // 验证和清理试题数据
    quizzes = quizzes
      .map((quiz, index) => ({
        ...quiz,
        id: quiz.id || `quiz_${Date.now()}_${index}`,
        correctAnswer: Math.max(0, Math.min(3, quiz.correctAnswer || 0)),
        options: quiz.options?.slice(0, 4) || [
          "选项A",
          "选项B",
          "选项C",
          "选项D",
        ],
        difficulty: quiz.difficulty || "medium",
        category: quiz.category || "综合",
      }))
      .filter(
        (quiz) =>
          quiz.question &&
          quiz.question.trim().length > 0 &&
          quiz.options.length === 4
      );

    const processingTime = Date.now() - startTime;
    console.log(
      `[${requestId}] 生成试题完成，数量: ${quizzes.length}, 耗时: ${processingTime}ms`
    );

    return NextResponse.json({
      quizzes,
      totalGenerated: quizzes.length,
      processingTime,
    });
  } catch (error) {
    console.error(`[${requestId}] 生成试题时发生错误:`, error);
    return NextResponse.json(
      { error: "生成试题时发生错误，请重试" },
      { status: 500 }
    );
  }
}
