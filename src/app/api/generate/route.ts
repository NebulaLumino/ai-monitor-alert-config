import { NextRequest, NextResponse } from "next/server";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { services, metrics, tool, channel } = body;
    const prompt = `You are a senior observability engineer. Generate monitoring and alerting configurations.

Services:
${services || "N/A"}
Metrics & Thresholds:
${metrics || "Standard system metrics (CPU, memory, disk, network)"}
Tool: ${tool || "Prometheus/Grafana"}
Notification: ${channel || "Default notification channel"}

Generate for ${tool || "Prometheus/Grafana"}:

${tool === "Prometheus/Grafana" ? `
1. **Prometheus alerting rules** (YAML) - PrometheusRule CRD with:
   - Alert name, expr (PromQL query), for duration, severity
   - Labels (severity, team, service)
   - Annotations (summary, description, runbook_url)

2. **Grafana dashboard JSON** - Basic dashboard with:
   - Panels for each service/metric
   - Appropriate queries
   - Alert indicators

3. **Alert routing** - How alerts flow from Prometheus → Alertmanager → ${channel || "notification channel"}
` : ""}
${tool === "PagerDuty" ? `
1. **PagerDuty service configuration** - Escalation policy, service settings
2. **Integration with Prometheus/CloudWatch** - webhook or direct integration config
3. **Alert routing rules** - based on severity and service
` : ""}
${tool === "Datadog" ? `
1. **Monitor definitions** (JSON/YAML) - Metric monitors with thresholds
2. **Dashboard configuration** - Widget layout for services
3. **Alert notification templates** - Message templates per severity
` : ""}
${tool === "CloudWatch" ? `
1. **CloudWatch alarms** (AWS CLI or CloudFormation snippet)
2. **Metric filter patterns**
3. **SNS topic configuration** for alert routing
` : ""}

Include 3-5 specific alert rules based on the provided services and metrics. Be production-ready.`;
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16"}` },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.3, max_tokens: 2000 }),
    });
    if (!response.ok) return NextResponse.json({ error: `API error: ${response.status}` }, { status: response.status });
    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No result generated." });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
