'use client';

import { Switch } from '@/components/ui/switch';
import { setPostPublishedAction } from '@/server/blog/actions';
import { useOptimistic, useTransition } from 'react';
import { toast } from 'sonner';

type PublishSwitchProps = {
	postId: string;
	published: boolean;
};

export const PublishSwitch = ({ postId, published }: PublishSwitchProps) => {
	const [isPending, startTransition] = useTransition();
	const [optimisticPublished, setOptimisticPublished] =
		useOptimistic(published);

	const onCheckedChange = (checked: boolean) =>
		startTransition(async () => {
			setOptimisticPublished(checked);

			const result = await setPostPublishedAction({
				postId,
				published: checked
			});

			if (!result.ok) {
				toast.error('Could not update the post. Please try again.');
				return;
			}

			toast.success(checked ? 'Post published' : 'Post unpublished');
		});

	return (
		<Switch
			checked={optimisticPublished}
			onCheckedChange={onCheckedChange}
			disabled={isPending}
			aria-label="Public"
		/>
	);
};
