"""Parse and validate ticket CSV files before any tickets are created."""

import csv
import io

MAX_CSV_BYTES = 2 * 1024 * 1024
MAX_RECORDS = 1000
REQUIRED_COLUMNS = ("customer_name", "instruction")


def parse_ticket_csv(content: bytes):
    try:
        text = content.decode("utf-8-sig")
    except UnicodeDecodeError as exc:
        raise ValueError("Upload a UTF-8 encoded CSV file.") from exc

    reader = csv.reader(io.StringIO(text, newline=""), strict=True)
    try:
        header = next(reader, None)
        if not header:
            raise ValueError("The CSV file is empty.")
        header = [column.strip() for column in header]
        if len(set(header)) != len(header) or not all(header):
            raise ValueError("CSV column names must be unique and non-empty.")
        if not all(column in header for column in REQUIRED_COLUMNS):
            raise ValueError("CSV must include customer_name and instruction columns.")
        name_index = header.index("customer_name")
        instruction_index = header.index("instruction")
        records = []
        while True:
            row_number = reader.line_num + 1
            row = next(reader, None)
            if row is None:
                break
            if not row or (len(row) == 1 and not row[0].strip()):
                continue
            if len(records) >= MAX_RECORDS:
                raise ValueError(f"Import at most {MAX_RECORDS} records per file.")
            error = None
            data = None
            if len(row) != len(header):
                error = "Column count does not match the header."
            else:
                name = row[name_index].strip()
                instruction = row[instruction_index].strip()
                if not name or len(name) > 100:
                    error = "Customer name must contain 1–100 characters."
                elif len(instruction) < 3:
                    error = "Instruction must contain at least 3 characters."
                elif "\x00" in name or "\x00" in instruction:
                    error = "Fields cannot contain null characters."
                else:
                    data = {"customer_name": name, "instruction": instruction}
            records.append((row_number, data, error))
    except csv.Error as exc:
        raise ValueError(f"Invalid CSV near line {reader.line_num}.") from exc
    if not records:
        raise ValueError("The CSV contains no ticket records.")
    return records
