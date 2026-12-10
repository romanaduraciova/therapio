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
				toast.error('Článek se nepodařilo upravit. Zkuste to prosím znovu.');
				return;
			}

			toast.success(checked ? 'Článek byl zveřejněn' : 'Článek byl skryt');
		});

	return (
		<Switch
			checked={optimisticPublished}
			onCheckedChange={onCheckedChange}
			disabled={isPending}
			aria-label="Veřejný"
		/>
	);
};
