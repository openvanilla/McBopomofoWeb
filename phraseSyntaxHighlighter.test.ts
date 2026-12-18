const highlighter = require("./phraseSyntaxHighlighter");

test.each(["-", " ", "\t"])("highlights generated readings separated by %j", (separator) => {
  const line = "小麥 ㄒㄧㄠˇ" + separator + "ㄇㄞˋ";
  const html = highlighter.renderHtml(line, separator);
  expect(html).not.toContain("syntax-token-error");
  expect(html.replace(/<[^>]+>/g, "")).toBe(line);
});

test("keeps the default phrase format strict", () => {
  expect(highlighter.renderHtml("小麥 ㄒㄧㄠˇ ㄇㄞˋ")).toContain("syntax-token-error");
});
