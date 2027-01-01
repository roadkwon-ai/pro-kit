import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { TEMPLATE } from "./helpers.mjs";

// 두 템플릿은 DB에 관한 것만 다르다. 아래 파일 말고는 바이트가 같아야 한다. 한쪽만 고치거나 더하면 이 테스트가 실패한다
const DIFFERENT =
  /^(?:README\.md|VERIFICATION\.md|tests\/template-docs\.test\.mjs|evals\/[^/]+\/triggers\.json|evals\/prokit-db\/evals\.json|evals\/seed\/files\/packages\/db\/src\/schema\/todo\.ts|files\/(?:AGENTS\.md|\.dev-cycle\.json|skills\.manifest\.json|docs\/adr\/.*|docs\/domain\/project\.md|licenses\/PROKIT-SCOPE\.md|\.agents\/skills\/prokit-db\/.*))$/;
const filesIn = (root) =>
  readdirSync(root, { recursive: true })
    .filter((f) => !/(?:^|\/)(?:\.DS_Store|\.omc)(?:\/|$)/.test(f) && statSync(join(root, f)).isFile() && !DIFFERENT.test(f))
    .sort();

const self = resolve(TEMPLATE);
const parent = dirname(self);
const siblings = readdirSync(parent).filter((n) => n !== basename(self) && existsSync(join(parent, n, "install.mjs")));

test("공통 파일이 형제 템플릿과 바이트가 같다", { skip: siblings.length === 0 && "형제 템플릿 없음" }, () => {
  for (const sib of siblings) {
    const [a, b] = [filesIn(self), filesIn(join(parent, sib))];
    assert.deepEqual(a, b, `${basename(self)}와 ${sib}의 파일 목록이 다르다`);
    const diff = a.filter((f) => !readFileSync(join(self, f)).equals(readFileSync(join(parent, sib, f))));
    assert.deepEqual(diff, [], `${basename(self)}와 ${sib}가 다르다. 한쪽 수정을 다른 쪽에도 복사한다`);
  }
});

const rootLicense = join(parent, "..", "LICENSE");
test("PROKIT-LICENSE.txt가 저장소 루트 LICENSE와 바이트가 같다", { skip: !existsSync(rootLicense) && "저장소 루트 LICENSE 없음" }, () => {
  assert.ok(readFileSync(join(self, "files/licenses/PROKIT-LICENSE.txt")).equals(readFileSync(rootLicense)), "루트 LICENSE를 고치면 두 템플릿의 PROKIT-LICENSE.txt에 복사한다");
});
