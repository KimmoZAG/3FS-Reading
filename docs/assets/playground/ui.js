export function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

export function button(label, onClick, primary = false) {
  const control = element("button", { class: primary ? "play-button play-primary" : "play-button", type: "button" }, label);
  control.addEventListener("click", onClick);
  return control;
}

export function select(controls, label, options, value, onChange) {
  const input = element("select", {}, ...options.map(([key, name]) => element("option", { value: key }, name)));
  input.value = value;
  input.addEventListener("change", () => onChange(input.value));
  controls.append(element("label", { class: "play-field" }, element("span", {}, label), input));
  return input;
}

export function slider(controls, label, min, max, initial, onInput) {
  const input = element("input", { type: "range", min, max, step: 1, value: initial, "aria-label": label });
  const value = element("span", { class: "play-value" }, initial);
  input.addEventListener("input", () => {
    value.textContent = input.value;
    onInput(input.valueAsNumber);
  });
  controls.append(element("label", { class: "play-field play-slider" }, element("span", {}, label, value), input));
  return input;
}

export function flow(items, label) {
  return element("ol", { class: "play-flow", "aria-label": label },
    ...items.map(([title, detail, tone]) => element("li", { "data-tone": tone ?? "idle" },
      element("strong", {}, title), element("span", {}, detail))));
}

export function metrics(items) {
  return element("dl", { class: "play-metrics" }, ...items.map(([name, value]) =>
    element("div", {}, element("dt", {}, name), element("dd", {}, value))));
}

export function table(headings, rows, label) {
  const head = element("thead", {}, element("tr", {}, ...headings.map((heading) => element("th", { scope: "col" }, heading))));
  const body = element("tbody", {}, ...rows.map(([name, ...values]) =>
    element("tr", {}, element("th", { scope: "row" }, name), ...values.map((value) => element("td", {}, value)))));
  return element("div", { class: "play-table", role: "region", "aria-label": label, tabindex: "0" },
    element("table", { "aria-label": label }, head, body));
}

export function bars(items, maximum, label) {
  return element("ul", { class: "play-bars", "aria-label": label }, ...items.map(([name, value, text, tone]) => {
    const fill = element("span", { class: "play-bar-fill", "aria-hidden": "true" });
    fill.style.width = `${value / maximum * 100}%`;
    return element("li", { "data-tone": tone ?? "idle" },
      element("span", {}, name), element("span", { class: "play-bar-track" }, fill), element("strong", {}, text));
  }));
}

export function log(items) {
  return element("ol", { class: "play-log", "aria-label": "操作记录" }, ...items.map((line) => element("li", {}, line)));
}
