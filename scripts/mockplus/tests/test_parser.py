"""mockplus.py argparse 回归:help 文案中的字面量 % 必须写成 %%。

Python 3.14+ 会在 add_argument 阶段校验 help;更早版本在 --help / format_help 时展开。
未转义的 −~49% 会触发 ValueError,导致所有子命令在解析参数前退出。
"""
import io
import sys
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import mockplus  # noqa: E402


class TestParserHelpPercent(unittest.TestCase):
    def test_build_parser_accepts_help_strings(self):
        parser = mockplus.build_parser()
        self.assertIsNotNone(parser)

    def test_data_help_renders_literal_percent(self):
        parser = mockplus.build_parser()
        data_parser = parser._subparsers._group_actions[0].choices["data"]
        help_text = data_parser.format_help()
        self.assertIn("−~49%", help_text)
        self.assertNotIn("−~49%%", help_text)

    def test_data_help_flag_exits_zero(self):
        stdout = io.StringIO()
        stderr = io.StringIO()
        with redirect_stdout(stdout), redirect_stderr(stderr):
            with self.assertRaises(SystemExit) as cm:
                mockplus.build_parser().parse_args(["data", "--help"])
        self.assertEqual(cm.exception.code, 0)
        self.assertIn("−~49%", stdout.getvalue())


if __name__ == "__main__":
    unittest.main()
