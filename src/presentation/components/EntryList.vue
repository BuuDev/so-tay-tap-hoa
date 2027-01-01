<script setup lang="ts">
import { PhBank, PhMoney, PhPencilSimple, PhTrash } from '@phosphor-icons/vue'
import { displayDate, formatVnd, type Entry } from '../../domain/revenue'
import { ask, commitEntries, entries } from '../../composition/store'

defineProps<{ items: Entry[] }>()
const emit = defineEmits<{ edit: [entry: Entry] }>()

async function remove(entry: Entry) {
  const yes = await ask({
    title: 'Xoá khoản này?',
    text: `${formatVnd(entry.amount)}, ngày ${displayDate(entry.date)}.`,
    yes: 'Xoá',
    danger: true,
  })
  if (!yes) return
  commitEntries(
    entries.value.filter((e) => e.id !== entry.id),
    'Đã xoá.',
    true,
  )
}
</script>

<template>
  <ul class="list">
    <li v-for="entry in items" :key="entry.id">
      <div class="grow">
        <div class="money">{{ formatVnd(entry.amount) }}</div>
        <div class="row wrap small">
          <span :class="['badge', entry.method]">
            <component :is="entry.method === 'cash' ? PhMoney : PhBank" weight="duotone" />
            {{ entry.method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản' }}
          </span>
          <span v-if="entry.note" class="muted">{{ entry.note }}</span>
        </div>
      </div>
      <button type="button" class="btn btn-sm" @click="emit('edit', entry)">
        <PhPencilSimple weight="duotone" />
        Sửa
      </button>
      <button type="button" class="btn btn-sm btn-danger" @click="remove(entry)">
        <PhTrash weight="duotone" />
        Xoá
      </button>
    </li>
  </ul>
</template>
