const toggleFieldState = (section, isActive) => {
  section.style.display = isActive ? "grid" : "none";
  section.querySelectorAll("input, select, textarea").forEach((element) => {
    element.disabled = !isActive;
  });
};

const updatePricingFields = (container) => {
  const modeInput = container.querySelector("input[name='pricing_mode']:checked");
  const mode = modeInput ? modeInput.value : "mrp";
  container.querySelectorAll(".pricing-fields").forEach((section) => {
    toggleFieldState(section, section.dataset.pricing === mode);
  });
};

const bindPricingToggle = () => {
  const pricingBlocks = document.querySelectorAll(".pricing-toggle");
  pricingBlocks.forEach((block) => {
    const form = block.closest("form") || document;
    updatePricingFields(form);
    block.addEventListener("change", () => updatePricingFields(form));
  });
};

document.addEventListener("DOMContentLoaded", () => {
  bindPricingToggle();
});
