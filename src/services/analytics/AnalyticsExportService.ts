/**
 * Analytics Export Service
 * STAT-005: Export des statistiques (CSV, PDF)
 *
 * Gère l'export des données analytics dans différents formats.
 */

import { logger } from '../../utils/logger';
import type {
  UnifiedAccountInsights,
  UnifiedPostMetrics,
  UnifiedDailyInsights,
  AnalyticsSummary,
} from './UnifiedAnalyticsService';

export interface ExportOptions {
  filename?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  platforms?: string[];
  includeCharts?: boolean;
}

class AnalyticsExportServiceClass {
  /**
   * Export des comptes en CSV
   */
  exportAccountsToCSV(
    accounts: UnifiedAccountInsights[],
    options?: ExportOptions
  ): string {
    const headers = [
      'Platform',
      'Username',
      'Followers',
      'Following',
      'Posts',
      'Engagement Rate (%)',
      'Reach',
      'Impressions',
      'Last Updated',
    ];

    const rows = accounts.map((account) => [
      account.platform,
      account.username,
      account.followers.toString(),
      (account.following || 0).toString(),
      account.posts.toString(),
      account.engagement.toFixed(2),
      (account.reach || 0).toString(),
      (account.impressions || 0).toString(),
      account.lastUpdated,
    ]);

    return this.generateCSV(headers, rows);
  }

  /**
   * Export des posts en CSV
   */
  exportPostsToCSV(
    posts: UnifiedPostMetrics[],
    options?: ExportOptions
  ): string {
    const headers = [
      'Platform',
      'Title',
      'Media Type',
      'Published At',
      'Likes',
      'Comments',
      'Shares',
      'Views',
      'Engagement (%)',
      'URL',
    ];

    const rows = posts.map((post) => [
      post.platform,
      this.escapeCSV(post.title),
      post.mediaType || 'text',
      post.createdAt,
      post.likes.toString(),
      post.comments.toString(),
      post.shares.toString(),
      (post.views || 0).toString(),
      post.engagement.toFixed(2),
      post.permalink,
    ]);

    return this.generateCSV(headers, rows);
  }

  /**
   * Export des insights quotidiens en CSV
   */
  exportDailyInsightsToCSV(
    insights: UnifiedDailyInsights[],
    options?: ExportOptions
  ): string {
    const headers = [
      'Date',
      'Platform',
      'Impressions',
      'Reach',
      'Engagement',
      'Followers',
      'Likes',
      'Comments',
      'Shares',
    ];

    const rows = insights.map((insight) => [
      insight.date,
      insight.platform,
      insight.impressions.toString(),
      insight.reach.toString(),
      insight.engagement.toString(),
      insight.followers.toString(),
      (insight.likes || 0).toString(),
      (insight.comments || 0).toString(),
      (insight.shares || 0).toString(),
    ]);

    return this.generateCSV(headers, rows);
  }

  /**
   * Export du résumé en CSV
   */
  exportSummaryToCSV(summary: AnalyticsSummary): string {
    const headers = ['Metric', 'Value', 'Change (%)'];

    const rows = [
      ['Total Followers', summary.totalFollowers.toString(), summary.followersGrowth.toFixed(2)],
      ['Total Reach', summary.totalReach.toString(), summary.reachGrowth.toFixed(2)],
      ['Total Impressions', summary.totalImpressions.toString(), summary.impressionsGrowth.toFixed(2)],
      ['Average Engagement', summary.avgEngagement.toFixed(2) + '%', summary.engagementGrowth.toFixed(2)],
      ['Connected Accounts', summary.accountsCount.toString(), '-'],
    ];

    // Ajouter le breakdown par plateforme
    rows.push(['', '', '']);
    rows.push(['Platform Breakdown', '', '']);

    Object.entries(summary.platformBreakdown).forEach(([platform, data]) => {
      rows.push([
        `${platform} Followers`,
        data.followers.toString(),
        '-',
      ]);
      rows.push([
        `${platform} Engagement`,
        data.engagement.toFixed(2) + '%',
        '-',
      ]);
    });

    return this.generateCSV(headers, rows);
  }

  /**
   * Génère un rapport complet en HTML (pour impression/PDF)
   */
  generateHTMLReport(
    summary: AnalyticsSummary,
    accounts: UnifiedAccountInsights[],
    topPosts: UnifiedPostMetrics[],
    options?: ExportOptions
  ): string {
    const dateStr = new Date().toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rapport Analytics - ${dateStr}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
      padding: 40px;
      max-width: 1200px;
      margin: 0 auto;
    }
    h1 { font-size: 28px; margin-bottom: 10px; color: #1a1a1a; }
    h2 { font-size: 20px; margin: 30px 0 15px; color: #333; border-bottom: 2px solid #eee; padding-bottom: 10px; }
    h3 { font-size: 16px; margin: 20px 0 10px; color: #555; }
    .date { color: #666; font-size: 14px; margin-bottom: 30px; }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
      margin: 20px 0;
    }
    .summary-card {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 20px;
      text-align: center;
    }
    .summary-card .value {
      font-size: 28px;
      font-weight: bold;
      color: #2563eb;
    }
    .summary-card .label {
      font-size: 14px;
      color: #666;
      margin-top: 5px;
    }
    .summary-card .change {
      font-size: 12px;
      margin-top: 5px;
    }
    .change.positive { color: #22c55e; }
    .change.negative { color: #ef4444; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
      font-size: 14px;
    }
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #eee;
    }
    th {
      background: #f8f9fa;
      font-weight: 600;
      color: #333;
    }
    tr:hover { background: #fafafa; }
    .platform-badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
      text-transform: capitalize;
    }
    .platform-instagram { background: #E1306C20; color: #E1306C; }
    .platform-facebook { background: #1877F220; color: #1877F2; }
    .platform-youtube { background: #FF000020; color: #FF0000; }
    .platform-tiktok { background: #00000020; color: #000000; }
    .platform-twitter { background: #1DA1F220; color: #1DA1F2; }
    .platform-linkedin { background: #0A66C220; color: #0A66C2; }
    .platform-pinterest { background: #E6002020; color: #E60020; }
    .footer {
      margin-top: 50px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      text-align: center;
      color: #999;
      font-size: 12px;
    }
    @media print {
      body { padding: 20px; }
      .summary-grid { grid-template-columns: repeat(2, 1fr); }
    }
  </style>
</head>
<body>
  <h1>Rapport Analytics</h1>
  <p class="date">Généré le ${dateStr}</p>

  <h2>Résumé</h2>
  <div class="summary-grid">
    <div class="summary-card">
      <div class="value">${this.formatNumber(summary.totalFollowers)}</div>
      <div class="label">Followers Total</div>
      <div class="change ${summary.followersGrowth >= 0 ? 'positive' : 'negative'}">
        ${summary.followersGrowth >= 0 ? '+' : ''}${summary.followersGrowth.toFixed(1)}%
      </div>
    </div>
    <div class="summary-card">
      <div class="value">${this.formatNumber(summary.totalImpressions)}</div>
      <div class="label">Impressions</div>
      <div class="change ${summary.impressionsGrowth >= 0 ? 'positive' : 'negative'}">
        ${summary.impressionsGrowth >= 0 ? '+' : ''}${summary.impressionsGrowth.toFixed(1)}%
      </div>
    </div>
    <div class="summary-card">
      <div class="value">${this.formatNumber(summary.totalReach)}</div>
      <div class="label">Reach</div>
      <div class="change ${summary.reachGrowth >= 0 ? 'positive' : 'negative'}">
        ${summary.reachGrowth >= 0 ? '+' : ''}${summary.reachGrowth.toFixed(1)}%
      </div>
    </div>
    <div class="summary-card">
      <div class="value">${summary.avgEngagement.toFixed(2)}%</div>
      <div class="label">Engagement Moyen</div>
      <div class="change ${summary.engagementGrowth >= 0 ? 'positive' : 'negative'}">
        ${summary.engagementGrowth >= 0 ? '+' : ''}${summary.engagementGrowth.toFixed(1)}%
      </div>
    </div>
  </div>

  <h2>Comptes Connectés (${accounts.length})</h2>
  <table>
    <thead>
      <tr>
        <th>Plateforme</th>
        <th>Compte</th>
        <th>Followers</th>
        <th>Posts</th>
        <th>Engagement</th>
        <th>Impressions</th>
      </tr>
    </thead>
    <tbody>
      ${accounts.map((account) => `
        <tr>
          <td><span class="platform-badge platform-${account.platform.toLowerCase()}">${account.platform}</span></td>
          <td>@${account.username}</td>
          <td>${this.formatNumber(account.followers)}</td>
          <td>${this.formatNumber(account.posts)}</td>
          <td>${account.engagement.toFixed(2)}%</td>
          <td>${this.formatNumber(account.impressions || 0)}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  ${topPosts.length > 0 ? `
    <h2>Top Publications</h2>
    <table>
      <thead>
        <tr>
          <th>Plateforme</th>
          <th>Titre</th>
          <th>Likes</th>
          <th>Commentaires</th>
          <th>Partages</th>
          <th>Engagement</th>
        </tr>
      </thead>
      <tbody>
        ${topPosts.slice(0, 10).map((post) => `
          <tr>
            <td><span class="platform-badge platform-${post.platform.toLowerCase()}">${post.platform}</span></td>
            <td>${this.escapeHTML(post.title.substring(0, 50))}${post.title.length > 50 ? '...' : ''}</td>
            <td>${this.formatNumber(post.likes)}</td>
            <td>${this.formatNumber(post.comments)}</td>
            <td>${this.formatNumber(post.shares)}</td>
            <td>${post.engagement.toFixed(2)}%</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : ''}

  <h2>Répartition par Plateforme</h2>
  <table>
    <thead>
      <tr>
        <th>Plateforme</th>
        <th>Followers</th>
        <th>Engagement</th>
        <th>Reach</th>
      </tr>
    </thead>
    <tbody>
      ${Object.entries(summary.platformBreakdown).map(([platform, data]) => `
        <tr>
          <td><span class="platform-badge platform-${platform}">${platform}</span></td>
          <td>${this.formatNumber(data.followers)}</td>
          <td>${data.engagement.toFixed(2)}%</td>
          <td>${this.formatNumber(data.reach)}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="footer">
    <p>Rapport généré par BasiraPublishing</p>
    <p>${dateStr}</p>
  </div>
</body>
</html>
    `.trim();
  }

  /**
   * Déclenche le téléchargement d'un fichier
   */
  downloadFile(content: string, filename: string, mimeType: string): void {
    try {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      logger.info('[AnalyticsExport] File downloaded:', filename);
    } catch (error) {
      logger.error('[AnalyticsExport] Error downloading file:', error);
      throw error;
    }
  }

  /**
   * Télécharge un CSV
   */
  downloadCSV(content: string, filename: string = 'analytics.csv'): void {
    this.downloadFile(content, filename, 'text/csv;charset=utf-8;');
  }

  /**
   * Télécharge un rapport HTML (peut être imprimé en PDF)
   */
  downloadHTMLReport(html: string, filename: string = 'analytics-report.html'): void {
    this.downloadFile(html, filename, 'text/html;charset=utf-8;');
  }

  /**
   * Ouvre le rapport dans une nouvelle fenêtre pour impression/PDF
   */
  openReportForPrint(html: string): void {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      // Attendre que le contenu soit chargé avant d'imprimer
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  }

  // Helpers privés
  private generateCSV(headers: string[], rows: string[][]): string {
    const csvHeaders = headers.join(',');
    const csvRows = rows.map((row) =>
      row.map((cell) => this.escapeCSV(cell)).join(',')
    );
    return [csvHeaders, ...csvRows].join('\n');
  }

  private escapeCSV(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  private escapeHTML(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  private formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  }
}

// Export singleton
export const analyticsExport = new AnalyticsExportServiceClass();
export const AnalyticsExportService = AnalyticsExportServiceClass;
export default AnalyticsExportServiceClass;
