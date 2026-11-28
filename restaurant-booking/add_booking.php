<?php
include 'db.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->user_id) && !empty($data->customer_name) && !empty($data->booking_date)) {
    $user_id = (int)$data->user_id;
    $customer_name = $conn->real_escape_string($data->customer_name);
    $phone = $conn->real_escape_string($data->phone);
    $booking_date = $conn->real_escape_string($data->booking_date);
    $booking_time = $conn->real_escape_string($data->booking_time);
    $guests = (int)$data->guests;
    $table_type = $conn->real_escape_string($data->table_type);
    $table_no = $conn->real_escape_string($data->table_no ?? 'T-01');
    $payment_method = $conn->real_escape_string($data->payment_method ?? 'UPI');

    $sql = "INSERT INTO bookings (user_id, customer_name, phone, booking_date, booking_time, guests, table_type, table_no, payment_method) 
            VALUES ('$user_id', '$customer_name', '$phone', '$booking_date', '$booking_time', '$guests', '$table_type', '$table_no', '$payment_method')";

    if ($conn->query($sql)) {
        echo json_encode(["status" => "success", "message" => "Table booked & payment confirmed!"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to book table"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Missing booking details"]);
}
?>