/**
 * 청첩장 RSVP · 방명록 저장용 Google Apps Script
 *
 * 설정 방법
 * 1. Google 스프레드시트를 새로 만든 뒤 [확장 프로그램] > [Apps Script] 를 엽니다.
 * 2. 기본 코드를 지우고 이 파일 내용을 그대로 붙여 넣고 저장합니다.
 * 3. [배포] > [새 배포] > 유형 '웹 앱'
 *      - 실행 사용자: 나
 *      - 액세스 권한: 모든 사용자
 *    로 배포하고, 나오는 웹 앱 URL(https://script.google.com/macros/s/.../exec)을 복사합니다.
 * 4. index.html 상단 CONFIG.BACKEND_URL 에 붙여 넣습니다.
 *
 * 시트 'RSVP', '방명록' 이 자동으로 생성됩니다.
 * 방명록에서 글을 숨기려면 '방명록' 시트의 '숨김' 열에 TRUE 를 입력하세요.
 * 코드를 수정했다면 [배포] > [배포 관리] > 수정 > 버전 '새 버전' 으로 다시 배포해야 반영됩니다.
 */

const SHEETS = {
  rsvp: { name: 'RSVP', header: ['일시', '구분', '참석 여부', '성함', '인원', '식사', '메모'] },
  guestbook: { name: '방명록', header: ['일시', '이름', '메시지', '숨김'] },
};

function sheet_(key) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const conf = SHEETS[key];
  let sh = ss.getSheetByName(conf.name);
  if (!sh) {
    sh = ss.insertSheet(conf.name);
    sh.appendRow(conf.header);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

const clean_ = (v, max) => String(v == null ? '' : v).slice(0, max).replace(/^[=+\-@]/, "'$&"); // 수식 삽입 방지

function doGet(e) {
  if (e.parameter.action === 'guestbook') {
    const rows = sheet_('guestbook').getDataRange().getValues().slice(1);
    const items = rows
      .filter((r) => r[1] !== '' && r[2] !== '')                                  // 빈 줄 건너뛰기
      .filter((r) => r[3] !== true && String(r[3]).toUpperCase() !== 'TRUE')       // 숨김 처리한 글 제외
      .map((r) => ({
        createdAt: r[0] instanceof Date ? r[0].toISOString() : '',
        name: String(r[1]),
        message: String(r[2]),
      }))
      .reverse()
      .slice(0, 300);
    return json_({ ok: true, items });
  }
  return json_({ ok: true });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const now = new Date();
    if (d.type === 'rsvp') {
      sheet_('rsvp').appendRow([now, clean_(d.side, 10), clean_(d.attend, 10), clean_(d.name, 20),
        clean_(d.count, 5), clean_(d.meal, 10), clean_(d.memo, 200)]);
    } else if (d.type === 'guestbook') {
      if (!d.name || !d.message) return json_({ ok: false, error: 'empty' });
      sheet_('guestbook').appendRow([now, clean_(d.name, 20), clean_(d.message, 300), false]);
    } else {
      return json_({ ok: false, error: 'unknown type' });
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
