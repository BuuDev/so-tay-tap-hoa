<script setup lang="ts">
import SignInForm from './SignInForm.vue'
import { useSignInView } from './useSignInView'

const { accountPhone, phone, password, showPassword, busy, notice, submit } = useSignInView()
</script>

<template>
  <div class="page sign-in">
    <SignInForm
      v-model:phone="phone"
      v-model:password="password"
      v-model:show-password="showPassword"
      :account-phone="accountPhone"
      :busy="busy"
      :notice="notice"
      @submit="submit"
    />
  </div>
</template>

<style scoped>
.page.sign-in {
  max-width: 28rem;
}
</style>
