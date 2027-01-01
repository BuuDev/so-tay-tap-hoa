export const meta = {
  name: 'soat-truoc-phat-hanh',
  description: 'Soát thay đổi trước một đợt phát hành: quyền dữ liệu, đồng bộ, giao diện người lớn tuổi, rồi kiểm lại từng phát hiện',
  whenToUse: 'Trước khi đưa một đợt thay đổi lớn lên production. args: { base: "<nhánh hoặc commit để so>" }, mặc định main.',
  phases: [
    { title: 'Soát', detail: 'ba góc nhìn chạy song song' },
    { title: 'Kiểm lại', detail: 'mỗi góc một người cố bác bỏ các phát hiện' },
  ],
}

const base = (args && args.base) || 'main'
const scope = `Phạm vi: thay đổi so với \`${base}\` (\`git diff ${base}...HEAD\` và các file chưa commit). Không sửa file.`

const FINDINGS = {
  type: 'object',
  properties: {
    checked: { type: 'array', items: { type: 'string' }, description: 'File hoặc bảng đã soát' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          file: { type: 'string' },
          line: { type: 'integer' },
          problem: { type: 'string' },
          scenario: { type: 'string', description: 'Các bước cụ thể dẫn tới hậu quả' },
          fix: { type: 'string' },
        },
        required: ['file', 'problem', 'scenario'],
      },
    },
  },
  required: ['checked', 'findings'],
}

const VERDICTS = {
  type: 'object',
  properties: {
    verdicts: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          index: { type: 'integer' },
          real: { type: 'boolean' },
          reason: { type: 'string' },
        },
        required: ['index', 'real', 'reason'],
      },
    },
  },
  required: ['verdicts'],
}

const LENSES = [
  {
    key: 'quyen',
    agentType: 'rls-auditor',
    prompt: `Soát quyền dữ liệu Supabase của dự án theo hướng dẫn của bạn. ${scope}`,
  },
  {
    key: 'dong-bo',
    prompt: `Đọc .claude/skills/dong-bo/SKILL.md. Tìm chỗ code vi phạm từng điều trong mục "Những điều luôn phải đúng": mất dòng, nhân đôi dòng, dòng đã xoá sống lại, lẫn sổ giữa hai tài khoản, chặn người dùng khi mất mạng. Mỗi phát hiện phải kèm trình tự thao tác trên hai máy dẫn tới lỗi. ${scope}`,
  },
  {
    key: 'giao-dien',
    agentType: 'ux-nguoi-lon-tuoi',
    prompt: `Soát các màn và chữ đã đổi theo hướng dẫn của bạn. ${scope}`,
  },
]

const results = await pipeline(
  LENSES,
  (lens) =>
    agent(lens.prompt, {
      label: `soat:${lens.key}`,
      phase: 'Soát',
      schema: FINDINGS,
      ...(lens.agentType ? { agentType: lens.agentType } : {}),
    }),
  (review, lens) => {
    if (!review.findings.length) return { lens: lens.key, checked: review.checked, findings: [] }
    return agent(
      `Dưới đây là các phát hiện của một người soát (${lens.key}). Với từng mục, đọc code và cố bác bỏ: kịch bản có xảy ra thật không, có chỗ nào khác đã chặn nó chưa. Chưa chắc thì real=false. Trả một verdict cho mỗi mục, index tính từ 0. Không sửa file.\n\n${JSON.stringify(review.findings, null, 2)}`,
      { label: `kiem:${lens.key}`, phase: 'Kiểm lại', schema: VERDICTS },
    ).then(
      (v) => ({
        lens: lens.key,
        checked: review.checked,
        findings: review.findings.map((f, i) => {
          const verdict = v.verdicts.find((x) => x.index === i)
          return { ...f, status: !verdict ? 'chưa kiểm' : verdict.real ? 'xác nhận' : 'bác bỏ', reason: verdict && verdict.reason }
        }),
      }),
      (e) => ({
        lens: lens.key,
        checked: review.checked,
        findings: review.findings.map((f) => ({ ...f, status: 'chưa kiểm', reason: e.message })),
      }),
    )
  },
)

const missing = LENSES.filter((_, i) => !results[i]).map((l) => l.key)
if (missing.length) log(`Góc soát không chạy xong: ${missing.join(', ')}`)

return { base, missing, results: results.filter(Boolean) }
