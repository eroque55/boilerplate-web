'use client';

import { CircleAlert, RefreshCw } from 'lucide-react';

import { handleError } from '@/utils/handleError';

import Button from '../Button';
import EmptyComponent from '../EmptyComponent';
import Icon from '../Icon';

type Props = {
  error?: unknown;
  title?: string;
  retryText?: string;
  onRetry?: () => void | Promise<unknown>;
  className?: string;
};

const ErrorState = ({
  error,
  title = 'Não foi possível carregar',
  retryText = 'Tentar novamente',
  onRetry,
  className,
}: Props) => {
  return (
    <EmptyComponent
      action={
        onRetry && (
          <Button
            withoutDelay
            leftIcon={<Icon icon={RefreshCw} />}
            text={retryText}
            variant="neutral"
            onClick={async () => {
              await onRetry();
            }}
          />
        )
      }
      className={className}
      description={error === undefined ? undefined : handleError(error)}
      icon={<Icon icon={CircleAlert} />}
      title={title}
    />
  );
};

export default ErrorState;
