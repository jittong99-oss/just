export default async function handler(req, res) {
  // CORS 설정 (필요한 경우 외부 도메인에서도 호출 가능하도록 허용)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const { date, startDate, endDate } = req.query;

  // Vercel의 프로젝트 설정 -> Environment Variables에 NEIS_API_KEY 이름으로 인증키를 등록해 주세요.
  const KEY = process.env.NEIS_API_KEY;
  const ATPT_OFCDC_SC_CODE = 'J10'; // 경기도교육청 코드
  const SD_SCHUL_CODE = '7631102'; // 공도중학교 코드

  let url = `https://open.neis.go.kr/hub/mealServiceDietInfo?Type=json&pIndex=1&pSize=100&ATPT_OFCDC_SC_CODE=${ATPT_OFCDC_SC_CODE}&SD_SCHUL_CODE=${SD_SCHUL_CODE}`;
  
  if (KEY) {
    url += `&KEY=${KEY}`;
  }

  if (date) {
    url += `&MLSV_YMD=${date}`;
  } else if (startDate && endDate) {
    url += `&MLSV_FROM_YMD=${startDate}&MLSV_TO_YMD=${endDate}`;
  } else {
    return res.status(400).json({ error: 'date 또는 (startDate 및 endDate) 파라미터가 필요합니다.' });
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`NEIS API가 ${response.status} 상태를 반환했습니다.`);
    }
    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    console.error('NEIS API 호출 중 에러 발생:', error);
    return res.status(500).json({ error: '나이스 API로부터 급식 데이터를 가져오는 데 실패했습니다.' });
  }
}
