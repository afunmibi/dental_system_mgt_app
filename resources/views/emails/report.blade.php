<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
</head>
<body style="margin:0;padding:24px;background:#f6f7f9;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
        <div style="background:#0d6efd;color:#ffffff;padding:16px 20px;font-size:17px;font-weight:bold;">
            {{ $hospitalName }}
        </div>
        <div style="padding:20px;">
            <p style="margin:0 0 14px;">Dear {{ $recipientName }},</p>

            <p style="margin:0 0 14px;line-height:1.5;">{{ $bodyLine }}</p>

            <p style="margin:0 0 14px;line-height:1.5;">
                The report is attached to this email as a PDF document
                (<strong>{{ $attachmentName }}</strong>).
            </p>

            <p style="margin:0;color:#6b7280;font-size:12px;line-height:1.5;">
                This message and any attachment contain confidential health information intended only
                for the named recipient. If you received it in error, please delete it and notify us.
            </p>
        </div>
        <div style="border-top:1px solid #e5e7eb;padding:12px 20px;color:#9ca3af;font-size:11px;text-align:center;">
            Sent by {{ $hospitalName }} — please do not reply to this automated message.
        </div>
    </div>
</body>
</html>
