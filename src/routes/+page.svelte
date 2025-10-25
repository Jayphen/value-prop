<script lang="ts">
	import { onMount } from 'svelte';
	import { convexClient } from '$lib/convexClient';
	import { api } from '../../convex/_generated/api';
	import type { Id } from '../../convex/_generated/dataModel';
	import * as Card from '$lib/components/ui/card';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { ScrollArea } from '$lib/components/ui/scroll-area';

	let sessionId: Id<'sessions'> | null = $state(null);
	let messages: Array<{ role: string; content: string; timestamp: number }> = $state([]);
	let session: any = $state(null);
	let inputValue = $state('');
	let isLoading = $state(false);
	let scrollContainer: HTMLDivElement;

	onMount(async () => {
		// Create a new session
		sessionId = await convexClient.mutation(api.sessions.createSession, {});

		// Subscribe to messages
		const unsubscribe = convexClient.onUpdate(api.sessions.getMessages, { sessionId }, (newMessages) => {
			messages = newMessages;
			setTimeout(scrollToBottom, 100);
		});

		// Subscribe to session updates
		const unsubscribeSession = convexClient.onUpdate(api.sessions.getSession, { sessionId }, (newSession) => {
			session = newSession;

			// If session status changed to generating, trigger AI generation
			if (newSession?.status === 'generating' && session?.status !== 'generating') {
				generateValueProp();
			}
		});

		return () => {
			unsubscribe();
			unsubscribeSession();
		};
	});

	function scrollToBottom() {
		if (scrollContainer) {
			scrollContainer.scrollTop = scrollContainer.scrollHeight;
		}
	}

	async function sendMessage() {
		if (!inputValue.trim() || !sessionId || isLoading) return;

		isLoading = true;
		const message = inputValue.trim();
		inputValue = '';

		try {
			const result = await convexClient.mutation(api.sessions.addMessage, {
				sessionId,
				content: message
			});

			setTimeout(scrollToBottom, 100);
		} catch (error) {
			console.error('Error sending message:', error);
		} finally {
			isLoading = false;
		}
	}

	async function generateValueProp() {
		if (!sessionId || !session) return;

		try {
			await convexClient.action(api.ai.generateValueProposition, {
				sessionId,
				answers: session.answers
			});
		} catch (error) {
			console.error('Error generating value proposition:', error);
		}
	}

	function handleKeyPress(event: KeyboardEvent) {
		if (event.key === 'Enter' && !event.shiftKey) {
			event.preventDefault();
			sendMessage();
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4 md:p-8">
	<div class="max-w-4xl mx-auto">
		<div class="text-center mb-8">
			<h1 class="text-4xl font-bold text-slate-900 dark:text-slate-50 mb-2">
				Value Proposition Generator
			</h1>
			<p class="text-slate-600 dark:text-slate-400">
				Let's craft a compelling value proposition for your business
			</p>
		</div>

		<Card.Root class="shadow-lg">
			<Card.Header class="border-b bg-white dark:bg-slate-800">
				<Card.Title>Chat</Card.Title>
				<Card.Description>
					{#if session?.status === 'completed'}
						Session complete! Review your value proposition above.
					{:else if session?.status === 'generating'}
						Generating your value proposition...
					{:else}
						Answer the questions to generate your value proposition
					{/if}
				</Card.Description>
			</Card.Header>
			<Card.Content class="p-0">
				<ScrollArea class="h-[500px] p-4" bind:this={scrollContainer}>
					<div class="space-y-4">
						{#each messages as message}
							<div class="flex {message.role === 'user' ? 'justify-end' : 'justify-start'}">
								<div
									class="max-w-[80%] rounded-lg px-4 py-2 {message.role === 'user'
										? 'bg-primary text-primary-foreground'
										: 'bg-muted'}"
								>
									<div class="whitespace-pre-wrap text-sm">{message.content}</div>
								</div>
							</div>
						{/each}
						{#if isLoading}
							<div class="flex justify-start">
								<div class="max-w-[80%] rounded-lg px-4 py-2 bg-muted">
									<div class="flex space-x-2">
										<div class="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
										<div class="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
										<div class="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
									</div>
								</div>
							</div>
						{/if}
					</div>
				</ScrollArea>
			</Card.Content>
			<Card.Footer class="border-t bg-white dark:bg-slate-800 p-4">
				<form onsubmit={(e) => { e.preventDefault(); sendMessage(); }} class="flex gap-2 w-full">
					<Input
						type="text"
						placeholder={session?.status === 'completed' ? 'Session complete' : 'Type your answer...'}
						bind:value={inputValue}
						onkeypress={handleKeyPress}
						disabled={isLoading || session?.status === 'completed'}
						class="flex-1"
					/>
					<Button
						type="submit"
						disabled={!inputValue.trim() || isLoading || session?.status === 'completed'}
					>
						Send
					</Button>
				</form>
			</Card.Footer>
		</Card.Root>

		<div class="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
			Powered by Convex and AI
		</div>
	</div>
</div>
