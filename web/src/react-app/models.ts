export type ModelId = "spam" | "newsgroup";

export type ModelInfo = {
	id: ModelId;
	name: string;
	summary: string;
	labels: Record<string, string>;
	examples: { title: string; text: string }[];
};

export const MODELS: ModelInfo[] = [
	{
		id: "spam",
		name: "SMSのスパム判定",
		summary: "英語のSMSが、スパムか普通のメッセージかを判定します。",
		labels: { spam: "スパム", ham: "普通のSMS" },
		examples: [
			{ title: "スパムらしい文", text: "WINNER!! You have won a free prize. Call 09061701461 now to claim" },
			{ title: "普通の文", text: "Are we still meeting for lunch tomorrow?" },
		],
	},
	{
		id: "newsgroup",
		name: "ニュースの話題",
		summary: "英語の投稿が、宇宙と自動車のどちらの話題かを判定します。",
		labels: { "sci.space": "宇宙", "rec.autos": "自動車" },
		examples: [
			{ title: "宇宙の話", text: "The rocket reached orbit and deployed the satellite" },
			{ title: "車の話", text: "I need new brake pads and an oil change for my car" },
		],
	},
];
