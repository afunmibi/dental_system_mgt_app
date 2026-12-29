<?php

namespace App\Services;

use App\Models\Setting;
use Barryvdh\DomPDF\Facade\Pdf;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Renders report data (title + named sections of tabular rows) as either a
 * CSV download or a styled PDF, so every report shares one export path.
 */
class ReportExportService
{
    private const CURRENCY_SYMBOLS = [
        'NGN' => '₦', 'USD' => '$', 'EUR' => '€', 'GBP' => '£',
        'GHS' => 'GH₵', 'KES' => 'KSh', 'ZAR' => 'R',
    ];

    public function currency(): string
    {
        return Setting::getValue('currency', 'NGN') ?: 'NGN';
    }

    public function money($value): string
    {
        $symbol = self::CURRENCY_SYMBOLS[$this->currency()] ?? ($this->currency() . ' ');
        return $symbol . number_format((float) $value, 2);
    }

    public function hospital(): array
    {
        return [
            'name' => Setting::getValue('hospital_name', 'Dental Specialist Hospital'),
            'address' => Setting::getValue('hospital_address', ''),
            'phone' => Setting::getValue('hospital_phone', ''),
            'email' => Setting::getValue('hospital_email', ''),
        ];
    }

    public function filename(string $base, string $format): string
    {
        return $base . '-' . now()->format('Ymd-His') . '.' . $format;
    }

    /**
     * @param  array<int, array{heading?: string, columns?: array, rows: array}>  $sections
     */
    public function respond(string $format, string $title, array $sections, array $meta, string $baseFilename): Response|StreamedResponse
    {
        $format = strtolower($format) === 'pdf' ? 'pdf' : 'csv';

        return $format === 'csv'
            ? $this->csv($title, $sections, $this->filename($baseFilename, 'csv'))
            : $this->pdf($title, $sections, $meta, $this->filename($baseFilename, 'pdf'));
    }

    private function csv(string $title, array $sections, string $filename): StreamedResponse
    {
        return response()->streamDownload(function () use ($title, $sections) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM so Excel reads accented/currency text
            fputcsv($out, [$title]);
            fputcsv($out, ['Generated', now()->format('Y-m-d H:i')]);
            fputcsv($out, []);

            foreach ($sections as $section) {
                if (!empty($section['heading'])) {
                    fputcsv($out, [$section['heading']]);
                }
                if (!empty($section['columns'])) {
                    fputcsv($out, $section['columns']);
                }
                foreach ($section['rows'] as $row) {
                    fputcsv($out, array_map(fn ($v) => is_scalar($v) || $v === null ? (string) $v : json_encode($v), $row));
                }
                fputcsv($out, []);
            }

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function pdf(string $title, array $sections, array $meta, string $filename): Response
    {
        return Pdf::loadHTML($this->renderHtml($title, $sections, $meta))
            ->setPaper('a4')
            ->setOption('isRemoteEnabled', false)
            ->download($filename);
    }

    /**
     * Raw PDF bytes, used when a report is attached to an email rather than
     * streamed as a download.
     */
    public function pdfBytes(string $title, array $sections, array $meta = []): string
    {
        return Pdf::loadHTML($this->renderHtml($title, $sections, $meta))
            ->setPaper('a4')
            ->setOption('isRemoteEnabled', false)
            ->output();
    }

    private function renderHtml(string $title, array $sections, array $meta): string
    {
        return view('reports.export', [
            'title' => $title,
            'sections' => $sections,
            'meta' => $meta,
            'hospital' => $this->hospital(),
        ])->render();
    }
}
