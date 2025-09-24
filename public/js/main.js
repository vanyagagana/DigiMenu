// public/js/main.js
import $ from "/js/jquery.min.js";

$(function () {
  const $modal = $("#loginModal");
  const $error = $("#loginError");

  // Open modal
  $("#loginBtn").on("click", () => {
    $modal.css("display", "flex").attr("aria-hidden", "false");
  });

  // Close modal
  $("#loginClose, #loginCancel").on("click", () => {
    $modal.hide().attr("aria-hidden", "true");
    $error.hide();
  });

  // Login form submit
  $("#loginForm").on("submit", function (e) {
    e.preventDefault();
    const payload = {
      email: $("input[name='email']").val(),
      password: $("input[name='password']").val(),
    };

    $.ajax({
      url: "/api/login",
      type: "POST",
      contentType: "application/json",
      data: JSON.stringify(payload),
      success: () => {
        window.location.href = "/menu";
      },
      error: (xhr) => {
        let msg = xhr.responseJSON?.message || "Login failed";
        $error.text(msg).show();
      },
    });
  });
});
