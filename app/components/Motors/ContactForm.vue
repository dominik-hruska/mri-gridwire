<template>
  <section id="contact-form" class="contact-form container">
    <h3 class="text-uppercase mb-24">{{ labels.title }}</h3>
    <form name="contact" method="POST" :action="endpoint" @submit="onSubmit">
      <input
        type="text"
        name="bot-field"
        class="hidden-field"
        tabindex="-1"
        autocomplete="off"
        aria-hidden="true"
        v-model.trim="form.botField" />
      <input type="hidden" name="listingName" :value="listingName" />
      <input type="hidden" name="listingSlug" :value="listingSlug" />
      <div class="field">
        <label class="text-uppercase" for="name">{{ labels.name }}</label>
        <input
          id="name"
          v-model.trim="form.name"
          name="name"
          type="text"
          autocomplete="name"
          required />
      </div>
      <div class="field">
        <label class="text-uppercase" for="email">{{ labels.email }}</label>
        <input
          id="email"
          v-model.trim="form.email"
          name="email"
          type="email"
          autocomplete="email"
          required />
      </div>
      <div class="field">
        <label class="text-uppercase" for="message">{{ labels.message }}</label>
        <textarea
          id="message"
          v-model.trim="form.message"
          name="message"
          rows="5"
          required />
      </div>
      <Button black type="submit" :disabled="status === 'loading'">
        {{ status === "loading" ? labels.sending : labels.submit }}
      </Button>
      <p v-if="status === 'success'" class="msg-success">{{ labels.success }}</p>
      <p v-else-if="status === 'error'" class="msg-error">{{ errorMsg }}</p>
    </form>
  </section>
</template>

<script lang="ts" setup>
import { computed, reactive, ref } from "vue";
import Button from "~/components/Button.vue";
import type { ContactFormLabels } from "~/types/car";

const props = defineProps<{
  listingName: string;
  listingSlug: string;
  labels: ContactFormLabels;
}>();

type Status = "idle" | "loading" | "success" | "error";

const config = useRuntimeConfig();
const endpoint = computed(
  () => config.public.contactFormEndpoint?.trim() ?? ""
);
const formToken = computed(() => config.public.contactFormToken?.trim() ?? "");

const status = ref<Status>("idle");
const errorMsg = ref<string>("");

const defaultMessage = () =>
  props.labels.defaultMessage.replace("{car}", props.listingName);

const form = reactive({
  name: "",
  email: "",
  message: defaultMessage(),
  botField: "",
});

const onSubmit = async (event: Event) => {
  event.preventDefault();
  status.value = "loading";
  errorMsg.value = "";

  try {
    if (form.botField) {
      status.value = "success";
      return;
    }

    if (!endpoint.value) {
      throw new Error("Contact form endpoint is not configured.");
    }

    const params = new URLSearchParams({
      name: form.name,
      email: form.email,
      message: form.message,
      listingName: props.listingName,
      listingSlug: props.listingSlug,
      botField: form.botField,
    });

    if (formToken.value) {
      params.set("token", formToken.value);
    }

    const response = await fetch(endpoint.value, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok || payload?.ok === false) {
      throw new Error(
        payload?.message || `Submission failed with ${response.status}`
      );
    }

    status.value = "success";
    form.name = "";
    form.email = "";
    form.message = defaultMessage();
    form.botField = "";
  } catch (e: any) {
    status.value = "error";
    errorMsg.value = e?.message || props.labels.error;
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

.hidden-field {
  display: none;
}
</style>
