// The rules marked [lint] in .claude/rules/luat-code.md. Layers and types are also checked by
// src/architecture.spec.ts; here they show up in the editor while the code is being written.
import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import vue from 'eslint-plugin-vue'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import vueParser from 'vue-eslint-parser'

const SPECS = '**/*.spec.ts'

/**
 * `explicit-module-boundary-types`, except inside a `create…` function: its type is inferred and exported with it
 * (`Sync`, `Admin`). The original rule only takes exact names, not a pattern.
 */
const original = tseslint.plugin.rules['explicit-module-boundary-types']
const isInCreate = (node) => {
  for (let up = node; up; up = up.parent) {
    const isNamed = up.type === 'FunctionDeclaration' || up.type === 'VariableDeclarator'
    if (isNamed && /^create[A-Z]/.test(up.id?.name ?? '')) return true
  }
  return false
}
const exportedReturnType = {
  meta: original.meta,
  defaultOptions: original.defaultOptions,
  create: (context) =>
    original.create(
      Object.create(context, {
        report: { value: (problem) => isInCreate(problem.node) || context.report(problem) },
      }),
    ),
}

/** A relative import that leaves for one of these folders of src/. */
const into = (folders, message) => ({ regex: `^(\\.{1,2}/)+(${folders.join('|')})(/|$)`, message })
const packages = (allowed, message) => ({ regex: allowed ? `^(?!\\.|(${allowed})(/|$))` : '^[^.]', message })

const NO_SUPABASE = { regex: '@supabase/', message: 'Chỉ infrastructure/supabase/ được dùng @supabase.' }

/** What the files of a folder may not import. Each folder is listed once: a later list replaces an earlier one. */
const imports = (files, patterns, ignores = []) => ({
  files: files.flatMap((folder) => (/\.ts$/.test(folder) ? [folder] : [`${folder}/**/*.ts`, `${folder}/**/*.vue`])),
  ignores: [SPECS, ...ignores],
  rules: { '@typescript-eslint/no-restricted-imports': ['error', { patterns }] },
})

const NOT_FROM_PRESENTATION = [
  into(['application', 'infrastructure'], 'presentation/ chỉ gọi composition/ và dùng kiểu, hàm thuần của domain/.'),
  packages('vue|@phosphor-icons/vue', 'presentation/ chỉ dùng gói giao diện.'),
]

export default tseslint.config(
  { ignores: ['**/dist/', '**/node_modules/', '.claude/', '.osdlc-kit/', '.vercel/', '.vitest/', 'supabase/.temp/'] },
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },

  js.configs.recommended,
  tseslint.configs.recommended,
  vue.configs['flat/essential'],

  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['**/*.vue'],
    languageOptions: { parser: vueParser, parserOptions: { parser: tseslint.parser, sourceType: 'module' } },
    rules: {
      'vue/block-lang': ['error', { script: { lang: 'ts' } }],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/define-emits-declaration': ['error', 'type-based'],
      'vue/require-typed-ref': 'error',
    },
  },
  {
    files: ['**/*.ts', '**/*.vue'],
    plugins: { local: { rules: { 'exported-return-type': exportedReturnType } } },
    rules: {
      // TypeScript already reports unknown names, and knows the types of the DOM and of Deno.
      'no-undef': 'off',
      'no-empty': ['error', { allowEmptyCatch: false }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-expect-error': true, 'ts-nocheck': true },
      ],
      '@typescript-eslint/no-non-null-assertion': 'warn',
      // A leading underscore says "here because the signature asks for it", as for TypeScript's own check.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_' },
      ],
      'local/exported-return-type': 'error',
    },
  },
  { files: [SPECS], rules: { 'local/exported-return-type': 'off' } },

  // Who may import what (the table "Tầng nào được import tầng nào").
  imports(
    ['src/domain'],
    [
      into(['application', 'infrastructure', 'composition', 'presentation'], 'domain/ chỉ import domain/.'),
      packages('', 'domain/ không dùng gói ngoài.'),
    ],
  ),
  imports(
    ['src/application'],
    [
      into(['infrastructure', 'composition', 'presentation'], 'application/ chỉ import domain/ và application/.'),
      packages('vue', 'application/ chỉ dùng gói vue.'),
    ],
  ),
  {
    files: ['src/application/**/*.ts'],
    ignores: [SPECS],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'ImportDeclaration[source.value="vue"][importKind!="type"] > ' +
            ':matches(ImportDefaultSpecifier, ImportNamespaceSpecifier, ' +
            'ImportSpecifier[importKind!="type"][imported.name!=/^(ref|shallowRef|reactive|computed)$/])',
          message: 'application/ chỉ lấy ref, shallowRef, reactive, computed và kiểu từ vue.',
        },
      ],
    },
  },
  imports(
    ['src/infrastructure'],
    [
      into(['composition', 'presentation'], 'infrastructure/ không import composition/ hay presentation/.'),
      NO_SUPABASE,
    ],
    ['src/infrastructure/supabase/**'],
  ),
  imports(
    ['src/infrastructure/supabase'],
    [into(['composition', 'presentation'], 'infrastructure/ không import composition/ hay presentation/.')],
  ),
  imports(['src/composition'], [into(['presentation'], 'composition/ không import presentation/.'), NO_SUPABASE]),
  imports(['src/presentation'], NOT_FROM_PRESENTATION, [
    'src/presentation/shared/components/**',
    'src/presentation/shop/**',
    'src/presentation/admin/**',
  ]),
  imports(
    ['src/presentation/shared/components'],
    [
      ...NOT_FROM_PRESENTATION,
      into(['composition', 'shop', 'admin'], 'Component nền không biết nghiệp vụ hay màn nào.'),
    ],
  ),
  imports(
    ['src/presentation/shop'],
    [...NOT_FROM_PRESENTATION, into(['admin'], 'Màn của cửa hàng không dùng đồ của trang quản trị.')],
  ),
  imports(
    ['src/presentation/admin'],
    [...NOT_FROM_PRESENTATION, into(['shop', 'composition/shop'], 'Trang quản trị không mở sổ của cửa hàng.')],
  ),
  imports(
    ['src/main.ts', 'src/admin.ts'],
    [
      into(['domain', 'application', 'infrastructure'], 'Tệp khởi động chỉ import composition/ và presentation/.'),
      packages('vue|@fontsource', 'Tệp khởi động chỉ dùng vue và phông chữ.'),
    ],
  ),

  // Last: turns off every rule about layout, which is Prettier's.
  prettier,
)
