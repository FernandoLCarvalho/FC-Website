import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import Icon from "@components/ui/icon";
import ContactLink from ".";

const meta = {
  title: "UI/ContactLink",
  component: ContactLink,
  tags: ["autodocs"],
  args: {
    href: "https://example.com/",
    children: "Contact me",
  },
  argTypes: {
    startIcon: { control: false },
  },
} satisfies Meta<typeof ContactLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithStartIcon: Story = {
  args: { children: "GitHub", startIcon: <Icon name="github" /> },
};

export const AllIcons: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
      {(["file", "linkedin", "github", "envelope", "whatsapp"] as const).map(
        (name) => (
          <ContactLink key={name} {...args} startIcon={<Icon name={name} />}>
            {name}
          </ContactLink>
        ),
      )}
    </div>
  ),
};

export const WebLinkOpensSafelyInNewTab: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link");

    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  },
};

export const LocalLinkStaysInTheSameTab: Story = {
  args: { href: "mailto:someone@example.com", children: "Email" },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("link"),
    ).not.toHaveAttribute("target");
  },
};
