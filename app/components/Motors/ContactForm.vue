<template>
  <section id="contact-form" class="contact-form container">
    <h3 class="text-uppercase mb-24">Contact seller</h3>

    <form
      :name="formName"
      method="POST"
      action="/netlify-forms.html"
      data-netlify="true"
      data-netlify-honeypot="bot-field"
      @submit="onSubmit">
      <input type="hidden" name="form-name" :value="formName" />
      <input
        type="text"
        name="bot-field"
        class="hidden-field"
        tabindex="-1"
        autocomplete="off" />
      <input type="hidden" name="listingName" :value="listingName" />
      <input type="hidden" name="listingSlug" :value="listingSlug" />
      <div class="field">
        <label class="text-uppercase" for="name">Name</label>
        <input
          id="name"
          v-model.trim="form.name"
          name="name"
          type="text"
          autocomplete="name"
          required />
      </div>

      <div class="field">
        <label class="text-uppercase" for="email">E-mail</label>
        <input
          id="email"
          v-model.trim="form.email"
          name="email"
          type="email"
          autocomplete="email"
          required />
      </div>

      <div class="field">
        <label class="text-uppercase" for="message">Message</label>
        <textarea
          id="message"
          v-model.trim="form.message"
          name="message"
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

const formName = "contact";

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

const onSubmit = async (event: Event) => {
  event.preventDefault();
  status.value = "loading";
  errorMsg.value = "";

  try {
    const formElement = event.currentTarget as HTMLFormElement | null;
    const action = formElement?.getAttribute("action") || "/";
    if (!formElement) {
      throw new Error("Form element not available");
    }

    const formData = new FormData(formElement);
    formData.set("form-name", formName);
    formData.set("listingName", props.listingName);
    formData.set("listingSlug", props.listingSlug);

    const params = new URLSearchParams();
    formData.forEach((value, key) => {
      params.append(key, String(value));
    });

    const response = await fetch(action, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    if (!response.ok) {
      throw new Error(`Submission failed with ${response.status}`);
    }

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

.hidden-field {
  display: none;
}
</style>
