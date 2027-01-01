<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Email;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Modules\Communications\Contracts\EmailSender;
use Modules\Communications\Exceptions\EmailGatewayNotConfiguredException;
use Modules\Communications\Jobs\SendEmailThroughGateway;
use Modules\Communications\Mail\EmailTemplateMailable;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Models\EmailInboxMessage;

final class EmailService implements EmailSender
{
    public function __construct(private EmailTemplateService $templateService) {}

    /**
     * @param  string|list<string>  $recipients
     */
    public function sendEmail(string|array $recipients, Mailable $mailable, ?string $gatewayName = null): void
    {
        $recipients = is_string($recipients)
            ? [mb_trim($recipients)]
            : array_map(mb_trim(...), $recipients);

        throw_if(
            $recipients === [] || in_array('', $recipients, true),
            InvalidArgumentException::class,
            'Email recipients are required.',
        );

        $gateway = $this->gateway($gatewayName);

        if ($mailable instanceof ShouldQueue) {
            SendEmailThroughGateway::dispatch((int) $gateway->getKey(), $recipients, $mailable)->afterCommit();

            return;
        }

        $this->deliver($gateway, $recipients, $mailable);
    }

    /**
     * @param  string|list<string>  $recipients
     * @param  array<string, string|int|float|bool>  $variables
     */
    public function sendTemplate(string|array $recipients, string $templateKey, array $variables = [], ?string $gatewayName = null): void
    {
        $content = $this->templateService->render($templateKey, $variables);

        $this->sendEmail(
            $recipients,
            new EmailTemplateMailable($content['subject'], $content['body']),
            $gatewayName,
        );
    }

    /**
     * @param  list<string>  $recipients
     */
    public function sendQueuedEmail(int $gatewayId, array $recipients, Mailable $mailable): void
    {
        $gateway = EmailGateway::query()
            ->where('is_enabled', true)
            ->find($gatewayId);

        throw_if($gateway === null, EmailGatewayNotConfiguredException::class);

        $this->deliver($gateway, $recipients, $mailable);
    }

    private function gateway(?string $gatewayName): EmailGateway
    {
        $gatewayQuery = EmailGateway::query()->where('is_enabled', true);

        if ($gatewayName === null) {
            $gatewayQuery->where('is_default', true);
        } else {
            $gatewayQuery->where('name', $gatewayName);
        }

        $gateway = $gatewayQuery->orderBy('id')->first();

        throw_if($gateway === null, EmailGatewayNotConfiguredException::class);

        return $gateway;
    }

    /**
     * @param  list<string>  $recipients
     */
    private function deliver(EmailGateway $gateway, array $recipients, Mailable $mailable): void
    {
        $mailerName = 'communications_email_gateway_'.$gateway->getKey();
        $encryption = $gateway->encryption;

        config()->set('mail.mailers.'.$mailerName, [
            'transport' => 'smtp',
            'scheme' => $encryption->scheme(),
            'host' => $gateway->host,
            'port' => $gateway->port,
            'username' => $gateway->username,
            'password' => $gateway->password,
            'timeout' => 10,
            'local_domain' => parse_url((string) config('app.url'), PHP_URL_HOST) ?: 'localhost',
            'auto_tls' => $encryption->usesAutoTls(),
            'require_tls' => $encryption->requiresTls(),
            'from' => [
                'address' => $gateway->from_address,
                'name' => $gateway->from_name,
            ],
        ]);

        $subject = $mailable->envelope()->subject ?? '';
        $body = html_entity_decode(strip_tags($mailable->render()), ENT_QUOTES | ENT_HTML5);

        Mail::purge($mailerName);
        Mail::mailer($mailerName)->to($recipients)->sendNow($mailable);

        foreach ($recipients as $recipient) {
            EmailInboxMessage::query()->create([
                'email_gateway_id' => $gateway->getKey(),
                'message_id' => Str::uuid()->toString(),
                'contact_email' => mb_strtolower($recipient),
                'sender_email' => $gateway->from_address,
                'recipient_email' => $recipient,
                'sender_name' => $gateway->from_name,
                'subject' => $subject,
                'body' => $body,
                'direction' => 'outbound',
                'message_at' => now(),
            ]);
        }
    }
}
