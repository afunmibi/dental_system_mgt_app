<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReportMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $reportTitle,
        public string $recipientName,
        public string $bodyLine,
        public string $pdfContents,
        public string $attachmentName,
        public string $hospitalName,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->reportTitle,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.report',
        );
    }

    public function attachments(): array
    {
        return [
            Attachment::fromData(fn () => $this->pdfContents, $this->attachmentName)
                ->withMime('application/pdf'),
        ];
    }
}
