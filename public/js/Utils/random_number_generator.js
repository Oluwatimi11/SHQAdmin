/**
 * Created by akin.akindolani on 6/16/16.
 */

function guid() {
    function s4() {
        return Math.floor((1 + Math.random()) * 0x10000)
            .toString(16)
            .substring(1);
    }
    return s4() + s4() + '-' + s4() + '-' + s4() + '-' +
        s4() + '-' + s4() + s4() + s4();
}

function pad(n, width, z) {
    z = z || '0';
    n = n + '';
    return n.length >= width ? n : new Array(width - n.length + 1).join(z) + n;
}

function formatDateToSqlDate(_date) {
    var formatted = _date.split('/').reverse();
    var temp = formatted[2];
    formatted[2] = pad(formatted[1], 2,0);
    formatted[1] = pad(temp,2,0);
    formatted = formatted.join('-') + " 00:00:00";
    return formatted;
}

function SubtractDaysFromDate(date, days) {
    return new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate() - days,
        date.getHours(),
        date.getMinutes(),
        date.getSeconds(),
        date.getMilliseconds()
    );
}