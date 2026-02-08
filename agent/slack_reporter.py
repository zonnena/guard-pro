"""Slack integration for the autonomous agent.

Uses the slack-sdk WebClient to send Block Kit reports.
Gracefully no-ops when no bot token is provided.
"""

from __future__ import annotations

from typing import Any


class SlackReporter:
    """Sends reports to a Slack channel."""

    def __init__(self, bot_token: str | None, channel: str | None) -> None:
        self.enabled = bool(bot_token and channel)
        self.channel = channel
        self._client = None

        if self.enabled:
            try:
                from slack_sdk import WebClient

                self._client = WebClient(token=bot_token)
            except ImportError:
                print("[slack] slack-sdk not installed — Slack disabled")
                self.enabled = False

    # -- public API -------------------------------------------------------

    def send_text(self, text: str) -> bool:
        """Send a plain text message. Returns True if sent."""
        if not self.enabled:
            return False
        try:
            self._client.chat_postMessage(channel=self.channel, text=text)
            return True
        except Exception as exc:
            print(f"[slack] Error sending message: {exc}")
            return False

    def send_completion_report(
        self,
        *,
        success: bool,
        summary: str,
        test_count: int,
        errors: list[str],
    ) -> bool:
        """Send a Block Kit completion report."""
        if not self.enabled:
            return False

        status_emoji = ":white_check_mark:" if success else ":x:"
        status_text = "PASSED" if success else "FAILED"

        blocks: list[dict[str, Any]] = [
            {
                "type": "header",
                "text": {
                    "type": "plain_text",
                    "text": f"{status_emoji} Guard-Pro Agent Report",
                },
            },
            {
                "type": "section",
                "fields": [
                    {
                        "type": "mrkdwn",
                        "text": f"*Status:*\n{status_text}",
                    },
                    {
                        "type": "mrkdwn",
                        "text": f"*Tests Run:*\n{test_count}",
                    },
                ],
            },
            {
                "type": "section",
                "text": {
                    "type": "mrkdwn",
                    "text": f"*Summary:*\n{summary[:2900]}",
                },
            },
        ]

        if errors:
            error_text = "\n".join(f"• {e}" for e in errors[:10])
            blocks.append({
                "type": "section",
                "text": {
                    "type": "mrkdwn",
                    "text": f"*Errors ({len(errors)}):*\n{error_text[:2900]}",
                },
            })

        blocks.append({"type": "divider"})

        try:
            self._client.chat_postMessage(
                channel=self.channel,
                text=f"Guard-Pro Agent: {status_text}",
                blocks=blocks,
            )
            return True
        except Exception as exc:
            print(f"[slack] Error sending report: {exc}")
            return False

    def send_error_notification(self, error: str) -> bool:
        """Send a simple error alert."""
        if not self.enabled:
            return False
        try:
            self._client.chat_postMessage(
                channel=self.channel,
                text=f":rotating_light: *Guard-Pro Agent Error*\n{error[:3000]}",
            )
            return True
        except Exception as exc:
            print(f"[slack] Error sending notification: {exc}")
            return False
