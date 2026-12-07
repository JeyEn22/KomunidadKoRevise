<?php

declare(strict_types=1);

namespace KomunidadKo\Registration;

final class RegistrationMailer
{
    public function sendAdminLoginCode(string $email, string $code): void
    {
        $this->send(
            $email,
            'KomunidadKo administrator sign-in code',
            "Your KomunidadKo administrator sign-in code is {$code}.\n\n"
                . "It expires in 5 minutes. If you did not request this code, you can ignore this message."
        );
    }

    public function sendOwnerRegistrationCode(string $email, string $code): void
    {
        $this->send(
            $email,
            'Verify your KomunidadKo owner registration',
            "Your KomunidadKo owner-registration verification code is {$code}.\n\n"
                . "It expires in 5 minutes. If you did not submit this registration, you can ignore this message."
        );
    }

    public function sendOwnerActivationLink(string $email, string $name, string $url): void
    {
        $this->send(
            $email,
            'Activate your KomunidadKo owner account',
            "Hello {$name},\n\n"
                . "Your subdivision registration has been approved. Use the secure link below to set your password and activate your KomunidadKo account:\n\n"
                . $url . "\n\n"
                . "This link expires in 24 hours. If it expires, contact the KomunidadKo administrator for a new one."
        );
    }

    public function sendOwnerReviewMessage(
        string $email,
        string $name,
        string $referenceCode,
        string $message
    ): void {
        $this->send(
            $email,
            'Update about your KomunidadKo subdivision registration',
            "Hello {$name},\n\n"
                . "The administrator has an update about registration {$referenceCode}:\n\n"
                . $message . "\n\n"
                . "Please contact the KomunidadKo administrator if you need help."
        );
    }

    private function send(string $email, string $subject, string $body): void
    {
        $fromAddress = \Database::env('MAIL_FROM_ADDRESS');
        $fromName = \Database::env('MAIL_FROM_NAME', 'KomunidadKo');
        if (
            !is_string($fromAddress)
            || filter_var($fromAddress, FILTER_VALIDATE_EMAIL) === false
            || !is_string($fromName)
            || preg_match('/[\r\n]/', $fromName) === 1
        ) {
            throw new MailDeliveryException(
                'Configure a valid MAIL_FROM_ADDRESS and MAIL_FROM_NAME before using email sign-in.'
            );
        }

        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new MailDeliveryException('The recipient email address is invalid.');
        }

        $encodedName = function_exists('mb_encode_mimeheader')
            ? mb_encode_mimeheader($fromName, 'UTF-8')
            : $fromName;
        $encodedSubject = function_exists('mb_encode_mimeheader')
            ? mb_encode_mimeheader($subject, 'UTF-8')
            : $subject;
        $headers = [
            'From: ' . $encodedName . ' <' . $fromAddress . '>',
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
        ];

        if (!mail($email, $encodedSubject, $body, implode("\r\n", $headers), '-f' . $fromAddress)) {
            throw new MailDeliveryException(
                'XAMPP could not send the email. Check the local Sendmail SMTP settings and try again.'
            );
        }
    }
}
