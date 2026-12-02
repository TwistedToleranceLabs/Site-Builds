import io
import json
import pathlib
import sys
import unittest
from unittest.mock import patch, MagicMock

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from preview_server import analyze_page, safe_target, fetch_page, submit_teardown


PUBLIC_DNS = [(2, 1, 6, "", ("93.184.216.34", 443))]


class Boundaries(unittest.TestCase):
    def test_private_and_local_targets_are_rejected(self):
        for target in ["http://localhost/", "http://a.internal/", "file:///etc/passwd", "https://user:pass@example.com", "https://example.com:8443"]:
            with self.subTest(target=target), self.assertRaises(ValueError):
                safe_target(target)
        for address in ["127.0.0.1", "10.0.0.1", "169.254.169.254", "192.168.0.1", "::1", "::ffff:127.0.0.1", "100.64.0.1"]:
            dns = [(2, 1, 6, "", (address, 443))]
            with patch("socket.getaddrinfo", return_value=dns), self.subTest(address=address), self.assertRaises(ValueError):
                safe_target("https://example.com")

    def test_mixed_public_private_dns_is_rejected(self):
        with patch("socket.getaddrinfo", return_value=PUBLIC_DNS + [(2, 1, 6, "", ("10.2.3.4", 443))]), self.assertRaises(ValueError):
            safe_target("https://example.com")

    def test_socket_uses_validated_ip_and_tls_uses_original_hostname(self):
        response = MagicMock(status=200)
        response.getheader.side_effect = lambda key, default=None: "text/html" if key == "Content-Type" else default
        response.read.side_effect = [b"<html><title>Real page</title></html>", b""]
        connection = MagicMock()
        connection.getresponse.return_value = response
        sock = MagicMock()
        context = MagicMock()
        context.wrap_socket.return_value = sock
        with patch("socket.getaddrinfo", return_value=PUBLIC_DNS), patch("socket.create_connection", return_value=sock) as dial, patch("ssl.create_default_context", return_value=context), patch("http.client.HTTPConnection", return_value=connection):
            html, url, status = fetch_page("https://example.com")
        self.assertIn("Real page", html)
        self.assertEqual(status, 200)
        self.assertEqual(dial.call_args.args[0], ("93.184.216.34", 443))
        context.wrap_socket.assert_called_once_with(sock, server_hostname="example.com")

    def test_redirect_to_localhost_is_rejected_before_second_socket(self):
        response = MagicMock(status=302)
        response.getheader.return_value = "http://localhost/admin"
        connection = MagicMock()
        connection.getresponse.return_value = response
        with patch("socket.getaddrinfo", return_value=PUBLIC_DNS), patch("socket.create_connection") as dial, patch("ssl.create_default_context"), patch("http.client.HTTPConnection", return_value=connection), self.assertRaises(ValueError):
            fetch_page("https://example.com")
        self.assertEqual(dial.call_count, 1)

    def test_blocked_page_has_no_fabricated_score(self):
        report = analyze_page(None, "https://example.com", 403)
        self.assertIsNone(report["score"])
        self.assertEqual(report["findings"], [])

    def test_only_observed_html_features_are_reported(self):
        html = '<title>Example</title><meta content="Small business" name="description"><meta name="viewport" content="width=device-width"><h1>Hello</h1><a href="/contact">Contact us</a>'
        report = analyze_page(html, "https://example.com", 200)
        self.assertEqual(report["passed"], 6)
        self.assertEqual(len(report["findings"]), 2)
        self.assertIn("not a speed", report["note"])

    def test_teardown_requires_contact_permission(self):
        with self.assertRaises(ValueError):
            submit_teardown({"name": "QA", "business": "QA", "email": "qa@example.invalid", "website": "example.com"})

    def test_no_success_without_verified_receipt(self):
        with patch("urllib.request.urlopen") as call:
            call.return_value.__enter__.return_value = io.BytesIO(b'{"received":false}')
            with self.assertRaises(ValueError):
                submit_teardown({"name": "QA", "business": "QA", "email": "qa@example.invalid", "website": "example.com", "consent": True})


if __name__ == "__main__":
    unittest.main()
