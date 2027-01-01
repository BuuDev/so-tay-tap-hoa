<script setup lang="ts">
import { longDate } from '../../../domain/revenue'
import storeImage from '../../assets/convenience_store_3d.png'
import { TODAY } from './today.texts'

defineProps<{ today: string }>()
</script>

<template>
  <section class="hero">
    <img :src="storeImage" alt="" />
    <div>
      <p class="date">{{ longDate(today) }}</p>
      <h2 class="question">{{ TODAY.question }}</h2>
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}
.hero img {
  width: clamp(3.4rem, 18vw, 5rem);
  height: auto;
  flex: none;
}
.question {
  font-size: clamp(1.15rem, 5.6vw, 1.45rem);
  font-weight: 700;
  line-height: 1.25;
}
.date {
  font-weight: 600;
  color: var(--accent-ink);
}
/* A laptop screen is low: the button that writes has to be in view without scrolling. */
@media (max-height: 850px) {
  .hero img {
    width: 3.2rem;
  }
}
/* On a phone the bar at the top and the line over the amount box say the same; the room goes to that box. */
@media (max-width: 620px) {
  .hero {
    display: none;
  }
}
</style>
