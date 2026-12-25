import { CircleAlert, CircleCheck } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '@/components/card';
import { useIntegrations, type Integration } from './integrations-api';

interface Step {
  name: string;
  title: string;
  text: string;
  isDone: boolean;
}

const isOn = ({ status }: Integration) => status === 'dashboard' || status === 'environment';

/** A connected payment service still needs its webhook on the live site. */
function needsWebhook(integration: Integration): boolean {
  return (
    isOn(integration) &&
    integration.fields.some(({ name, value }) => name.includes('WEBHOOK') && value === null)
  );
}

/** Either provider runs the assistant, so the other one is not a missing step. */
const ASSISTANT_PROVIDERS = new Set(['openrouter', 'anthropic']);

function getSteps(integrations: Integration[]): Step[] {
  const hasAssistant = integrations.some(
    (integration) => ASSISTANT_PROVIDERS.has(integration.name) && isOn(integration),
  );
  const needed = integrations.filter(
    (integration) =>
      !hasAssistant || !ASSISTANT_PROVIDERS.has(integration.name) || isOn(integration),
  );
  return needed.flatMap((integration): Step[] => {
    const { name, title, purpose, status } = integration;
    const steps: Step[] = [
      {
        name,
        title,
        text: status === 'unreadable' ? 'Enter the keys again.' : purpose,
        isDone: isOn(integration),
      },
    ];
    if (needsWebhook(integration)) {
      steps.push({
        name,
        title: `${title} webhook`,
        text: 'Without it, a payment is confirmed only when the customer comes back to the shop.',
        isDone: false,
      });
    }
    return steps;
  });
}

/** Shown to the owner until every service is connected. Hidden from staff who cannot change keys. */
export function SetupChecklist() {
  const { data } = useIntegrations();
  if (!data) return null;

  const steps = getSteps(data.integrations);
  const open = steps.filter(({ isDone }) => !isDone);
  if (open.length === 0) return null;

  return (
    <Card
      title="Finish setting up the shop"
      description={`${steps.length - open.length} of ${steps.length} done. Each service works as soon as its keys are saved.`}
    >
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {steps.map(({ name, title, text, isDone }) => (
          <li key={title} className="flex items-start gap-3 rounded-field bg-base-200 px-4 py-3">
            {isDone ? (
              <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
            ) : (
              <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" />
            )}
            <div className="min-w-0">
              <p className="font-medium">
                {title}
                <span className="sr-only">{isDone ? ': connected' : ': not connected'}</span>
              </p>
              {!isDone && (
                <>
                  <p className="text-sm text-base-content/75">{text}</p>
                  <Link
                    to={`/admin/integrations?open=${name}`}
                    className="link text-sm font-medium"
                  >
                    Set up {title}
                  </Link>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
