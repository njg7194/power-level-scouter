import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { name, birthDate } = await req.json();

    if (!name || !birthDate) {
      return NextResponse.json(
        { error: "이름과 생년월일을 입력해주세요." },
        { status: 400 }
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `당신은 드래곤볼 세계관의 스카우터입니다. 사용자의 이름과 생년월일을 기반으로 재미있고 유니크한 전투력과 특수능력을 생성해주세요.

사용자 정보:
- 이름: ${name}
- 생년월일: ${birthDate}

다음 JSON 형식으로 정확히 응답해주세요 (다른 텍스트 없이 JSON만):
{
  "powerLevel": 숫자 (1000 ~ 999999999 사이, 이름과 생년월일의 특성을 재미있게 반영),
  "title": "전투력에 맞는 칭호 (예: 지구의 수호자, 전설의 슈퍼 사이어인, 우주 최강의 전사 등)",
  "abilities": [
    {
      "name": "특수능력 이름 (한글, 드래곤볼/애니메이션 스타일)",
      "description": "능력 설명 (1-2문장)",
      "icon": "이모지 1개"
    }
  ],
  "analysis": "이 사람의 전투력에 대한 재미있는 분석 (2-3문장, 드래곤볼 캐릭터와 비교하거나 유머러스하게)",
  "weakness": "약점 하나 (유머러스하게)",
  "compatibleFighter": "드래곤볼 캐릭터 중 가장 잘 맞는 파트너",
  "battleCry": "이 사람만의 전투 함성 (짧고 임팩트있게)"
}

특수능력은 3개를 생성하고, 이름의 특성이나 생년월일의 숫자를 창의적으로 활용해서 유니크한 능력을 만들어주세요.
전투력은 이름의 글자 수, 생년월일의 숫자 조합 등을 활용해 결정하되, 재미있는 변동을 주세요.
9000 이상이면 "It's over 9000!" 밈을 활용할 수 있습니다.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse AI response");
    }

    const data = JSON.parse(jsonMatch[0]);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "전투력 측정 중 오류가 발생했습니다. 다시 시도해주세요." },
      { status: 500 }
    );
  }
}
