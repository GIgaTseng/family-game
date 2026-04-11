<?php
// 設置讀取的文件路徑
$file = 'game.txt';

// 檢查文件是否存在
if (file_exists($file)) {
    // 讀取文件內容
    $game_data = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    
    // 將每一行的數字轉換為數字陣列
    $board = [];
    foreach ($game_data as $line) {
        $board[] = array_map('intval', explode(' ', $line));
    }
    
    // 將棋盤數據轉換為JSON格式並返回
    echo json_encode($board);
} else {
    // 如果文件不存在，返回錯誤
    echo json_encode(["error" => "game.txt file not found."]);
}
?>