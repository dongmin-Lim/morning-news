# 뉴스모음집
평일에 발행되는 국내·세계 뉴스 브리핑의 날짜별 공개 아카이브입니다. 공개 기사 링크와 자체 요약만 저장합니다.

## GitHub Pages
공개 저장소의 **Settings → Pages → Build and deployment**에서 **Deploy from a branch → main → /(root)**를 선택합니다. 이 사이트의 `archive.json`은 GitHub Pages의 Jekyll이 `editions/*.json` 파일을 찾아 날짜 목록을 만듭니다. **.nojekyll을 추가하지 마세요.**
GitHub Pages가 생성한 사이트 주소가 공개 주소입니다. 브리핑은 한국시간 기준입니다.

## 발행 데이터
`editions/YYYY-MM-DD.json`에 UTF-8 JSON 한 파일을 추가합니다. 파일명과 `date`는 발행일입니다. `from`/`to`는 취재 범위입니다. 이 파일만 갱신하면 변경 사항이 다음 Pages 빌드에 반영됩니다. 예시 구조:
`{"date":"2026-12-14","from":"2026-12-11","to":"2026-12-13","domestic":[],"world":[]}`
각 배열에는 중요도순으로 검증된 뉴스 최대 10건을 넣습니다. 각 항목: `{"title":"기사 제목","summary":"독자적인 한국어 요약","category":"경제","source":"출처명","url":"https://원문링크"}`. 개인정보, 메일/채팅 내용, 원문 복제, 비공개 원본과 인증 정보는 저장하지 않습니다.


상세 요약은 각 항목의 선택 필드 `detail`(직접 작성한 짧은 문단 문자열 배열, 최대 3개)로 제공됩니다. `detailSources`에는 추가 검증 출처를 선택적으로 넣을 수 있습니다. 각 출처 필드는 `name`과 `url`입니다. `detail`을 생략한 브리핑은 기존 한줄 요약과 원문 링크만 보입니다. 기사 전문은 수집하거나 재게시하지 않습니다.

자동차 기사에 사진을 포함할 경우 `image` 객체에 Wikimedia Commons의 허용된 이미지 주소 `url`, 짧은 대체텍스트 `alt`, 설명 `caption`, 저작자 `credit`, 라이선스 이름 `license`와 해당 파일·라이선스 링크(`sourceUrl`, `licenseUrl`)를 기록합니다. `width`, `height`는 실제 표시 파일의 픽셀 크기입니다. 기사 사진으로 오인할 수 있는 자료사진에는 그 사실을 표시합니다. 권리가 확인되지 않으면 사진 없이 발행합니다.
