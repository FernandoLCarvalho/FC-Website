import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import ChatPanel from ".";
import { resetConversation } from "../conversation/store";

const meta = {
  title: "Chat/Panel",
  component: ChatPanel,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { story: { inline: false, height: "680px" } },
  },
  args: { onClose: fn() },
  beforeEach: () => {
    resetConversation();
  },
} satisfies Meta<typeof ChatPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Greeting and suggestions. Switch the toolbar locale to check each language. */
export const FirstOpen: Story = {};

export const SuggestionAnswered: Story = {
  play: async ({ canvasElement }) => {
    const [suggestion] = within(within(canvasElement).getByRole("list")).getAllByRole(
      "button",
    );

    await userEvent.click(suggestion);
  },
};

/** Storybook has no chat API, so a free question shows the failure state. */
export const Unavailable: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.type(canvas.getByRole("textbox"), "Anything?{Enter}");

    await expect(canvas.getByRole("textbox")).toHaveValue("");
  },
};
