<?php
include 'db.php';

$user_id = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;

$sql = "SELECT * FROM bookings WHERE user_id = $user_id ORDER BY booking_date DESC, booking_time DESC";
$result = $conn->query($sql);

$bookings = [];
while ($row = $result->fetch_assoc()) {
    $bookings[] = $row;
}

echo json_encode($bookings);
?>