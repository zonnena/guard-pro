"""Guard-Pro Autonomous Dev/Test Agent — CLI entry point.

Usage:
    python autonomous_agent_demo.py [OPTIONS]

Example:
    python autonomous_agent_demo.py \\
        --project-dir C:\\VibeCding\\guard-pro \\
        --dangerously-skip-permissions \\
        --task test_all_api_endpoints
"""

from __future__ import annotations

import os
import sys

import click
from dotenv import load_dotenv

from agent.core import Agent, AgentResult, DEFAULT_TASK
from agent.slack_reporter import SlackReporter

load_dotenv()


@click.command()
@click.option(
    "--project-dir",
    default=".",
    show_default=True,
    type=click.Path(exists=True, file_okay=False),
    help="Path to the Guard-Pro project root.",
)
@click.option(
    "--base-url",
    default="http://localhost:3000",
    show_default=True,
    help="Base URL of the running Next.js app.",
)
@click.option(
    "--task",
    "task_name",
    default="test_all_api_endpoints",
    show_default=True,
    help="Task to execute (or a free-form instruction).",
)
@click.option(
    "--dangerously-skip-permissions",
    is_flag=True,
    default=False,
    help="Skip interactive confirmation for write_file and run_command.",
)
def main(
    project_dir: str,
    base_url: str,
    task_name: str,
    dangerously_skip_permissions: bool,
) -> None:
    """Run the Guard-Pro autonomous test agent."""

    # --- API key ---
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        click.echo("Error: ANTHROPIC_API_KEY environment variable is not set.", err=True)
        sys.exit(1)

    # --- Slack (optional) ---
    slack_token = os.environ.get("SLACK_BOT_TOKEN")
    slack_channel = os.environ.get("SLACK_CHANNEL", "#guard-pro-tests")
    slack = SlackReporter(bot_token=slack_token, channel=slack_channel)

    if slack.enabled:
        click.echo(f"[config] Slack enabled — channel: {slack_channel}")
    else:
        click.echo("[config] Slack disabled (no SLACK_BOT_TOKEN)")

    # --- Resolve task ---
    task_text: str | None = None
    if task_name != "test_all_api_endpoints":
        task_text = task_name  # treat as free-form instruction

    click.echo(f"[config] Project dir: {os.path.abspath(project_dir)}")
    click.echo(f"[config] Base URL:    {base_url}")
    click.echo(f"[config] Task:        {task_name}")
    click.echo(f"[config] Skip perms:  {dangerously_skip_permissions}")
    click.echo()

    # --- Run agent ---
    agent = Agent(
        api_key=api_key,
        base_url=base_url,
        project_dir=os.path.abspath(project_dir),
        slack_reporter=slack,
        skip_permissions=dangerously_skip_permissions,
    )

    result: AgentResult = agent.run(task=task_text)

    # --- Print summary ---
    click.echo("\n" + "=" * 60)
    click.echo("AGENT SUMMARY")
    click.echo("=" * 60)
    click.echo(f"Status:     {'PASSED' if result.success else 'FAILED'}")
    click.echo(f"API calls:  {result.test_count}")
    click.echo(f"Errors:     {len(result.errors)}")
    click.echo("-" * 60)
    click.echo(result.summary[:3000])
    click.echo("=" * 60)

    if result.errors:
        click.echo("\nErrors:")
        for err in result.errors[:20]:
            click.echo(f"  - {err[:200]}")

    # --- Slack report ---
    slack.send_completion_report(
        success=result.success,
        summary=result.summary,
        test_count=result.test_count,
        errors=result.errors,
    )

    # --- Exit code ---
    sys.exit(0 if result.success else 1)


if __name__ == "__main__":
    main()
