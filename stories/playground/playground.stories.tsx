import type { Meta, StoryObj } from "@storybook/react-vite";
import { Playground } from "./playground.js";

const meta = { title: "Playground", component: Playground, parameters: { options: { showPanel: false } } } satisfies Meta<typeof Playground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Workspace: Story = {};
