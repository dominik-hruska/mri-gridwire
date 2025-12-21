<template>
  <section id="contact-form" class="contact-form container">
    <h3 class="text-uppercase mb-24">Contact seller</h3>

    <form @submit.prevent="onSubmit">
      <div class="field">
        <label class="text-uppercase" for="name">Name</label>
        <input
          id="name"
          v-model.trim="form.name"
          type="text"
          autocomplete="name"
          required />
      </div>

      <div class="field">
        <label class="text-uppercase" for="email">E-mail</label>
        <input
          id="email"
          v-model.trim="form.email"
          type="email"
          autocomplete="email"
          required />
      </div>

      <div class="field">
        <label class="text-uppercase" for="message">Message</label>
        <textarea
          id="message"
          v-model.trim="form.message"
          rows="5"
          required
          :placeholder="defaultMessage" />
      </div>

      <Button black type="submit" :disabled="status === 'loading'">
        {{ status === "loading" ? "sending…" : "send message" }}
      </Button>

      <p v-if="status === 'success'" class="msg-success">Sent.</p>
      <p v-else-if="status === 'error'" class="msg-error">{{ errorMsg }}</p>
    </form>
  </section>
</template>

<script lang="ts" setup>
import { computed, reactive, ref } from "vue";
import Button from "~/components/Button.vue";

const props = defineProps<{
  listingName: string;
  listingSlug: string;
}>();

type Status = "idle" | "loading" | "success" | "error";

const status = ref<Status>("idle");
const errorMsg = ref<string>("");

const form = reactive({
  name: "",
  email: "",
  message: "",
});

const defaultMessage = computed(
  () => `Hi, I'm interested in ${props.listingName}. Is it still available?`
);

const onSubmit = async () => {
  status.value = "loading";
  errorMsg.value = "";

  try {
    await $fetch("/api/contact-seller", {
      method: "POST",
      body: {
        listingName: props.listingName,
        listingSlug: props.listingSlug,
        name: form.name,
        email: form.email,
        message: form.message,
      },
    });

    status.value = "success";
    form.name = "";
    form.email = "";
    form.message = "";
  } catch (e: any) {
    status.value = "error";
    errorMsg.value =
      e?.data?.message || "Something went wrong. Please try again.";
  }
};
</script>

<style lang="scss" scoped>
.contact-form {
  padding-bottom: space(120);
  scroll-margin-top: space(64);
}

.field {
  display: grid;
  gap: space(8);
  margin-bottom: space(16);

  input,
  textarea {
    width: 100%;
    border: pxToRem(1) solid color(black);
    padding: space(12);
    background: color(base);
    font: inherit;
  }

  textarea {
    resize: none;
  }
}

.msg-success {
  margin-top: space(16);
}

.msg-error {
  margin-top: space(16);
}
</style>
